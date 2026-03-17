import json
import urllib.request

from django.conf import settings
from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from subscription.models import UserSubscription
from users.permissions import IsUserRole


def is_domain_question(message):
    allowed_keywords = [
        'paint',
        'painting',
        'surface',
        'coating',
        'primer',
        'finishing',
        'wall',
        'wood',
        'metal',
        'plaster',
    ]
    text = message.lower()
    return any(keyword in text for keyword in allowed_keywords)


def local_expert_answer(message):
    return (
        'For painting and surface finishing, start with proper surface preparation (cleaning, sanding, and primer), '
        'then choose the correct coating for the material and environment. '
        f'Your question was: "{message}". I can help with paint types, prep steps, durability, and finish selection.'
    )


def ask_openai(message):
    if not settings.OPENAI_API_KEY:
        return local_expert_answer(message)

    payload = {
        'model': 'gpt-4o-mini',
        'messages': [
            {
                'role': 'system',
                'content': (
                    'You are a painting and surface finishing assistant. '
                    'Only answer questions in this domain. Keep responses concise and practical.'
                ),
            },
            {'role': 'user', 'content': message},
        ],
        'temperature': 0.4,
    }

    req = urllib.request.Request(
        'https://api.openai.com/v1/chat/completions',
        data=json.dumps(payload).encode('utf-8'),
        headers={
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {settings.OPENAI_API_KEY}',
        },
        method='POST',
    )

    try:
        with urllib.request.urlopen(req, timeout=20) as response:
            body = json.loads(response.read().decode('utf-8'))
            return body['choices'][0]['message']['content'].strip()
    except Exception:
        return local_expert_answer(message)


class AIChatbotView(APIView):
    permission_classes = [IsUserRole]

    def post(self, request):
        message = request.data.get('message', '').strip()
        if not message:
            return Response({'detail': 'message is required.'}, status=status.HTTP_400_BAD_REQUEST)

        subscription = UserSubscription.objects.filter(
            user=request.user, is_active=True
        ).select_related('tier').first()
        if not subscription:
            return Response(
                {'detail': 'Active subscription required to use the chatbot.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        if subscription.usage_left <= 0:
            return Response(
                {'detail': 'No usage left for your current subscription tier.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        if not is_domain_question(message):
            return Response(
                {'detail': 'I only answer questions about painting and surface finishing.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        answer = ask_openai(message)
        subscription.usage_left -= 1
        subscription.save(update_fields=['usage_left'])

        return Response({'answer': answer, 'usage_left': subscription.usage_left})
