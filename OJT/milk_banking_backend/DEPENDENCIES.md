# Required Dependencies for Enhanced Auth System

## Installation Command

Run this command to install all required dependencies:

```bash
npm install @nestjs/jwt @nestjs/passport @nestjs/throttler @nestjs/config passport passport-jwt bcrypt nodemailer class-validator class-transformer
```

## Development Dependencies

```bash
npm install --save-dev @types/bcrypt @types/nodemailer @types/passport-jwt
```

## Package Versions (Recommended)

```json
{
  "dependencies": {
    "@nestjs/jwt": "^10.2.0",
    "@nestjs/passport": "^10.0.3",
    "@nestjs/throttler": "^5.1.2",
    "@nestjs/config": "^3.1.1",
    "passport": "^0.7.0",
    "passport-jwt": "^4.0.1",
    "bcrypt": "^5.1.1",
    "nodemailer": "^6.9.8",
    "class-validator": "^0.14.1",
    "class-transformer": "^0.5.1"
  },
  "devDependencies": {
    "@types/bcrypt": "^5.0.2",
    "@types/nodemailer": "^6.4.14",
    "@types/passport-jwt": "^4.0.1"
  }
}
```

## Optional Dependencies (For Full Features)

### For SendGrid Email Provider
```bash
npm install @sendgrid/mail
```

### For Twilio SMS
```bash
npm install twilio
npm install --save-dev @types/twilio
```

## Notes

- These packages are essential for the auth system to function
- The lint errors you see in the IDE will be resolved once these packages are installed
- Make sure your Node.js version is 16+ for best compatibility
- After installation, run `npm run build` to verify everything compiles correctly
