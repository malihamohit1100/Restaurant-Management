from rest_framework.test import APITestCase
from rest_framework import status

from apps.accounts.models import User


class AuthenticationAPITests(APITestCase):

    def test_customer_registration(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "email": "newcustomer@test.com",
                "first_name": "Test",
                "last_name": "Customer",
                "password": "StrongPassword123!",
                "password_confirm": "StrongPassword123!",
            },
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED,
        )

        user = User.objects.get(email="newcustomer@test.com")

        self.assertEqual(user.role, "CUSTOMER")
        self.assertNotEqual(
            user.password,
            "StrongPassword123!",
        )

    def test_registration_rejects_mismatched_passwords(self):
        response = self.client.post(
            "/api/auth/register/",
            {
                "email": "another@test.com",
                "password": "StrongPassword123!",
                "password_confirm": "DifferentPassword123!",
            },
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )