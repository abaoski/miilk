import { auth } from '../../lib/auth';
import 'dotenv/config';

async function seedAdmin() {
  try {
    // Check if admin exists (using auth API or just try to create)
    // We can't easily check existence without direct DB access or listUsers (if enabled)
    // Let's try to sign up, if it fails, we assume it exists.
    
    console.log('Attempting to seed admin...');
    
    try {
        await auth.api.signUpEmail({
            body: {
                email: 'admin@milkbank.com',
                password: 'Admin@InitialPassword123',
                name: 'System Administrator',
                // role: 'Admin', // Custom field - Handled by database hook or manually updated if needed
                firstName: 'System',
                lastName: 'Administrator',
                isActive: true
            } as any, // Cast to any to bypass type check for custom fields if not inferred
            asResponse: false
        });
        
        console.log('✅ Initial admin created successfully!');
        console.log('📧 Email: admin@milkbank.com');
        console.log('🔑 Password: Admin@InitialPassword123');
        console.log('⚠️  IMPORTANT: Change this password immediately after first login!');

    } catch (e) {
        if (e.body?.message === "User already exists" || e.message?.includes("already exists")) {
            console.log('❌ Admin already exists');
        } else {
            console.error('❌ Error creating admin:', e);
        }
    }

  } catch (error) {
    console.error('❌ Unexpected error seeding admin:', error);
  }
  
  // We need to close the pool created in auth.ts, but it's not exported.
  // Process exit will handle it.
  process.exit(0);
}

seedAdmin();
