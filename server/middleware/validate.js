import { z } from 'zod';

/**
 * Reusable Express middleware for validating request body with Zod
 */
export function validateBody(schema) {
  return (req, res, next) => {
    // Honeypot check: bots fill hidden inputs
    if (req.body && req.body.website) {
      return res.status(400).json({
        success: false,
        error: 'Invalid submission rejected',
      });
    }

    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issues = result.error.issues.map((i) => ({
        path: i.path.join('.'),
        message: i.message,
      }));
      return res.status(400).json({
        success: false,
        error: issues[0]?.message || 'Validation error',
        details: issues,
      });
    }

    req.validatedBody = result.data;
    next();
  };
}

// Validation schemas for all form types

export const BookingSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters').max(100),
  phone: z.string().min(10, 'Valid 10-digit phone number is required').max(15),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  address: z.string().max(300).optional().or(z.literal('')),
  deviceType: z.string().max(50).optional().default('Laptop'),
  brandModel: z.string().max(100).optional().or(z.literal('')),
  issueDescription: z.string().min(5, 'Issue description must be at least 5 characters').max(2000),
  serviceType: z.string().max(50).optional().default('Doorstep Diagnostic'),
  website: z.string().optional().or(z.literal('')),
});

export const DesktopQuoteSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters').max(100),
  phone: z.string().min(10, 'Valid 10-digit phone number is required').max(15),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  companyName: z.string().max(100).optional().or(z.literal('')),
  location: z.string().max(100).optional().or(z.literal('')),
  useCase: z.string().min(2, 'Use case is required').max(100),
  quantity: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]).optional().default(1),
  components: z.record(z.any()).optional().default({}),
  specialRequirements: z.string().max(2000).optional().or(z.literal('')),
  gstin: z.string().max(20).optional().or(z.literal('')),
  website: z.string().optional().or(z.literal('')),
});

export const LeadSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  phone: z.string().min(10, 'Valid 10-digit phone number is required').max(15),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  serviceCategory: z.string().max(100).optional().default('General Inquiry'),
  message: z.string().min(3, 'Message must be at least 3 characters').max(2000),
  source: z.string().max(50).optional().default('contact_page'),
  website: z.string().optional().or(z.literal('')),
});

export const LoginSchema = z.object({
  email: z.string().email('Valid email address required').optional(),
  password: z.string().min(1, 'Password required').optional(),
  googleCredential: z.string().min(10).optional(),
}).refine((data) => data.googleCredential || (data.email && data.password), {
  message: 'Must provide either Google credential or email and password',
});

export const UpdateStatusSchema = z.object({
  status: z.string().min(1, 'Status is required').max(50),
  notes: z.string().max(1000).optional().or(z.literal('')),
  assignee: z.string().max(100).optional().or(z.literal('')),
  notifyCustomer: z.boolean().optional().default(true),
});
