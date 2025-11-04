from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.decorators import api_view
from django.shortcuts import get_object_or_404

from rest_framework.permissions import AllowAny
from rest_framework import status as http_status

from .models import Category, Session, Participant, ParticipantLink
from .serializers import CategorySerializer, SessionSerializer, ParticipantSerializer, ParticipantLinkSerializer
from .engines import ENGINES, ComputeError

# Категории (для модалки)
class CategoryListView(APIView):
    def get(self, request):
        qs = Category.objects.filter(is_active=True).order_by('id')
        return Response(CategorySerializer(qs, many=True, context={'request': request}).data)

# Сессии
class SessionCreateView(APIView):
    def post(self, request):
        ser = SessionSerializer(data=request.data)
        if not ser.is_valid():
            return Response(ser.errors, status=400)
        category = ser.validated_data['category']  # объект Category
        obj = Session.objects.create(category=category, lang=ser.validated_data.get('lang','en'))
        return Response(SessionSerializer(obj).data, status=201)

class SessionDetailUpdateView(APIView):
    def get(self, request, pk):
        obj = get_object_or_404(Session, pk=pk)
        return Response(SessionSerializer(obj).data)

    def patch(self, request, pk):
        obj = get_object_or_404(Session, pk=pk)
        data = request.data or {}
        if 'data' in data:
            obj.data = data['data']
        if 'lang' in data:
            obj.lang = data['lang']
        obj.save()
        return Response(SessionSerializer(obj).data)

# Участники
class ParticipantListCreateView(APIView):
    def get(self, request, session_id):
        sess = get_object_or_404(Session, pk=session_id)
        return Response(ParticipantSerializer(sess.participants.all(), many=True).data)

    def post(self, request, session_id):
        sess = get_object_or_404(Session, pk=session_id)
        ser = ParticipantSerializer(data=request.data)
        if ser.is_valid():
            p = Participant.objects.create(session=sess, **ser.validated_data)
            return Response(ParticipantSerializer(p).data, status=201)
        return Response(ser.errors, status=400)

class ParticipantDetailView(APIView):
    def patch(self, request, session_id, pk):
        p = get_object_or_404(Participant, pk=pk, session_id=session_id)
        ser = ParticipantSerializer(instance=p, data=request.data, partial=True)
        if ser.is_valid():
            for f, v in ser.validated_data.items():
                setattr(p, f, v)
            p.save()
            return Response(ParticipantSerializer(p).data)
        return Response(ser.errors, status=400)

    def delete(self, request, session_id, pk):
        p = get_object_or_404(Participant, pk=pk, session_id=session_id)
        p.delete()
        return Response(status=204)

# Расчёт
@api_view(['POST'])
def session_compute(request, pk):
    sess = get_object_or_404(Session, pk=pk)
    engine_cls = ENGINES.get(sess.category.engine)
    if not engine_cls:
        return Response({"detail": "Engine not implemented"}, status=400)

    try:
        # считаем
        result = engine_cls.compute(sess, list(sess.participants.all()))
        # сохраняем summary в session.result
        sess.result = result
        sess.save(update_fields=['result'])

        # раскидываем суммы на участников
        per = result.get('per_participant', {})
        # лучше один раз выбрать QuerySet и потом обновлять
        ps = list(sess.participants.all())
        for p in ps:
            p.amount_due = float(per.get(str(p.id), 0))
            p.save(update_fields=['amount_due'])

        # отдаём то, что ждёт фронт
        return Response({
            "participants": ParticipantSerializer(ps, many=True).data,
            "result": sess.result
        })
    except ComputeError as e:
        return Response({"detail": str(e)}, status=400)

# Ссылки
@api_view(['POST'])
def session_generate_links(request, pk):
    sess = get_object_or_404(Session, pk=pk)
    for p in sess.participants.all():
        ParticipantLink.objects.get_or_create(session=sess, participant=p)
    links = ParticipantLink.objects.filter(session=sess)
    return Response(ParticipantLinkSerializer(links, many=True).data)

class ParticipantLinkView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request, token):
        link = get_object_or_404(ParticipantLink, token=token)
        data = {
            'participant': ParticipantSerializer(link.participant).data,
            'session': SessionSerializer(link.session).data,
            'status': link.status,
        }
        return Response(data)

    def patch(self, request, token):
        link = get_object_or_404(ParticipantLink, token=token)
        new_status = (request.data or {}).get('status')
        if new_status not in ('pending', 'paid', 'declined'):
            return Response({'detail': 'bad status'}, status=400)
        link.status = new_status
        link.save(update_fields=['status'])
        # вернём короткий объект (как в списке ссылок)
        return Response({'token': str(link.token),
                         'participant': link.participant_id,
                         'status': link.status}, status=http_status.HTTP_200_OK)
