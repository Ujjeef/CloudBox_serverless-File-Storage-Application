# CloudBox — Serverless File Storage App

An attractive serverless file storage web application built using:

- AWS S3
- AWS Lambda
- API Gateway
- IAM Roles
- HTML, CSS, JavaScript

## Features

- Upload files to AWS S3
- View uploaded files
- Download files using presigned URLs
- Delete files from S3
- Modern responsive UI
- Drag-and-drop file selection
- File statistics

## Architecture

```text
User Browser
   ↓
HTML + JavaScript Frontend
   ↓
API Gateway HTTP API
   ↓
AWS Lambda
   ↓
Amazon S3 Bucket
```

## Project Structure

```text
serverless-file-storage-app/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── lambda/
│   ├── index.mjs
│   └── package.json
│
├── docs/
│   └── AWS_SETUP_STEPS.md
│
└── README.md
```

## Setup

Follow the step-by-step guide inside:

```text
docs/AWS_SETUP_STEPS.md
```

## Important Files To Edit

### 1. Lambda Environment Variable

Set this in AWS Lambda:

```text
BUCKET_NAME = your-s3-bucket-name
```

### 2. Frontend API URL

Edit:

```text
frontend/app.js
```

Replace:

```js
const API_URL = "PASTE_YOUR_API_GATEWAY_URL_HERE";
```

with your API Gateway URL.

## Project Explanation

The frontend asks API Gateway for a temporary upload URL.
API Gateway triggers Lambda.
Lambda creates a presigned URL for S3.
The browser uploads the file directly to S3.
For listing, Lambda reads the objects from S3.
For downloading, Lambda creates a temporary download URL.
For deleting, Lambda removes the selected object from S3.

## Best For

- NPTEL Cloud Computing project
- AWS beginner project
- Resume project
- Cloud internship preparation

## Future Improvements

- User login with Amazon Cognito
- Folder support
- File preview
- File size limit
- Private user-specific storage
- DynamoDB metadata storage
- CloudFront hosting
