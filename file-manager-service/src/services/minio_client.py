from minio import Minio
from minio.error import S3Error
from src.core.config import settings
import io

class MinioClient:
    def __init__(self):
        self.client = Minio(
            settings.MINIO_ENDPOINT,
            access_key=settings.MINIO_ACCESS_KEY,
            secret_key=settings.MINIO_SECRET_KEY,
            secure=settings.MINIO_SECURE
        )
        self._ensure_bucket(settings.MINIO_BUCKET_RAW)

    def _ensure_bucket(self, bucket_name: str):
        if not self.client.bucket_exists(bucket_name):
            self.client.make_bucket(bucket_name)

    def upload_file(self, file_data: bytes, object_name: str, content_type: str) -> str:
        try:
            result = self.client.put_object(
                settings.MINIO_BUCKET_RAW,
                object_name,
                io.BytesIO(file_data),
                len(file_data),
                content_type=content_type
            )
            return f"{settings.MINIO_BUCKET_RAW}/{object_name}"
        except S3Error as e:
            raise Exception(f"MinIO Upload Error: {e}")

    def get_file(self, bucket: str, object_name: str):
        try:
            response = self.client.get_object(bucket, object_name)
            return response
        except S3Error as e:
            raise Exception(f"MinIO Get Error: {e}")
            
    def get_presigned_url(self, object_name: str):
         return self.client.get_presigned_url(
            "GET",
            settings.MINIO_BUCKET_RAW,
            object_name,
        )

minio_client = MinioClient()
