from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import random
import json

def index(request):
    return render(request, 'randomizer/index.html')

@csrf_exempt
def pick_random(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Only POST allowed'}, status=400)
    try:
        payload = json.loads(request.body.decode('utf-8'))
        students = payload.get('students', [])

        students = [s.strip() for s in students if s.strip()]
        if not students:
            return JsonResponse({'error': 'No students provided'}, status=400)
        chosen = random.choice(students)
        return JsonResponse({'chosen': chosen})
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=400)

