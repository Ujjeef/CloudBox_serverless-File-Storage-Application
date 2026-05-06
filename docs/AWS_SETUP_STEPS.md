# AWS Setup Steps

## 1. Create S3 Bucket

Recommended region: `ap-south-1`

Create bucket:

```text
Bucket name: yourname-file-storage-app
Block Public Access: ON
Versioning: Enable
Default encryption: Enable
```

Do not make the bucket public.
This project uses presigned URLs.

---

## 2. Create Lambda Function

```text
Function name: file-storage-api
Runtime: Node.js 20.x or Node.js 22.x
Architecture: x86_64
```

Add environment variable:

```text
BUCKET_NAME = yourname-file-storage-app
```

Upload/deploy the Lambda code from the `lambda/` folder.

If you are editing directly in the AWS Lambda console, copy `index.mjs` content.
If dependencies are missing, upload a zip created from the lambda folder after running:

```bash
npm install
zip -r lambda-deployment.zip .
```

---

## 3. Add IAM Permission To Lambda Role

Open Lambda → Configuration → Permissions → Role name → Add inline policy.

Replace bucket name:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:PutObject",
        "s3:GetObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::yourname-file-storage-app",
        "arn:aws:s3:::yourname-file-storage-app/*"
      ]
    }
  ]
}
```

---

## 4. Create API Gateway HTTP API

Create routes:

```text
GET     /files
POST    /upload-url
POST    /download-url
DELETE  /files
OPTIONS /{proxy+}
```

Connect all routes to the same Lambda function.

Copy your API URL, for example:

```text
https://abc123.execute-api.ap-south-1.amazonaws.com
```

Paste it in:

```text
frontend/app.js
```

Replace:

```js
const API_URL = "PASTE_YOUR_API_GATEWAY_URL_HERE";
```

---

## 5. Run Frontend

Open `frontend/index.html` in your browser.

Better option in VS Code:

Install extension: Live Server
Right click `index.html` → Open with Live Server

---

## 6. Test

1. Select a file
2. Click Upload
3. Check S3 bucket
4. Refresh file list
5. Download file
6. Delete file

---

## Screenshots To Take

- S3 bucket
- Lambda code
- Lambda environment variable
- IAM policy
- API Gateway routes
- Frontend upload success
- File visible inside S3
