from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser
from rest_framework import status
from PIL import Image
import numpy as np
from django.conf import settings
from pathlib import Path

_model = None

def _get_model():
    global _model
    if _model is not None:
        return _model

    model_path = Path(settings.BASE_DIR) / "digit_model.h5"

    if not model_path.exists():
        raise FileNotFoundError(
            f"Model file not found at {model_path}"
        )

    if model_path.stat().st_size == 0:
        raise FileNotFoundError(
            f"Model file is empty at {model_path}"
        )

    # ✅ FIX: compile=False (IMPORTANT 🔥)
    from tensorflow import keras
    _model = keras.models.load_model(model_path, compile=False)

    return _model


class PredictDigitView(APIView):
    parser_classes = [MultiPartParser]

    def post(self, request, format=None):
        # ✅ Debug print
        print("🔥 API HIT")

        if "image" not in request.FILES:
            return Response(
                {"error": "No image file provided"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        file_obj = request.FILES["image"]

        try:
            img = Image.open(file_obj).convert("L")
        except Exception:
            return Response(
                {"error": "Invalid image file"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ✅ Resize
        img = img.resize((28, 28))

        # ✅ Convert to numpy
        img_array = np.array(img, dtype=np.float32)

        # ✅ Smart invert
        if np.mean(img_array) > 127:
            img_array = 255 - img_array

        # ✅ Normalize
        img_array = img_array / 255.0

        try:
            model = _get_model()
        except Exception as e:
            return Response(
                {"error": f"Model load error: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        # ✅ Shape fix
        try:
            if len(model.input_shape) == 2:
                img_array = img_array.reshape(1, 28 * 28)
            else:
                img_array = img_array.reshape(1, 28, 28, 1)
        except:
            img_array = img_array.reshape(1, 28, 28, 1)

        # ✅ Prediction
        try:
            prediction = model.predict(img_array)
            digit = int(np.argmax(prediction))
        except Exception as e:
            return Response(
                {"error": f"Prediction error: {str(e)}"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        return Response({
            "predicted_digit": digit,
            "probabilities": prediction.tolist()
        })