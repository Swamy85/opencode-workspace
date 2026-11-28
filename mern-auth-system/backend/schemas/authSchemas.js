import {z} from 'zod';

// Validation rules for registration endpoint

export const registerSchema=z.object({
    username:z.string().trim().min(3,'Username must be at least 3 characters'),
    email:z.string().email('Invalid email address format'),
    password:z.string().min(8,'Password must be at least 8 characters long'),
    role:z.enum(['user','admin']).optional()
});

// Validation rules for login endpoint
export const loginSchema = z.object({
  email: z.string().email('Invalid email address format'),
  password: z.string().min(1, 'Password is required')
});