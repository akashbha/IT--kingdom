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
  customerName: z.string().max(100).optional(),
  name: z.string().max(100).optional(),
  phone: z.string().min(10, 'Valid 10-digit phone number is required').max(15),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  address: z.string().max(300).optional().or(z.literal('')),
  deviceType: z.string().max(50).optional(),
  type: z.string().max(50).optional(),
  brand: z.string().max(100).optional(),
  deviceBrand: z.string().max(100).optional(),
  brandModel: z.string().max(100).optional().or(z.literal('')),
  model: z.string().max(100).optional(),
  deviceModel: z.string().max(100).optional(),
  service: z.string().max(100).optional(),
  serviceIssue: z.string().max(100).optional(),
  serviceType: z.string().max(50).optional(),
  issueDescription: z.string().max(2000).optional(),
  detailedSymptoms: z.string().max(2000).optional(),
  symptoms: z.string().max(2000).optional(),
  website: z.string().optional().or(z.literal('')),
}).refine((data) => {
  const issue = data.issueDescription || data.detailedSymptoms || data.symptoms;
  return Boolean(issue && issue.trim().length >= 5);
}, {
  message: 'Issue description must be at least 5 characters',
  path: ['issueDescription'],
});

export const DesktopQuoteSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters').max(100),
  phone: z.string().min(10, 'Valid 10-digit phone number is required').max(15),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  companyName: z.string().max(100).optional().or(z.literal('')),
  location: z.string().max(100).optional().or(z.literal('')),
  useCase: z.string().min(2, 'Use case is required').max(100),
  category: z.string().max(50).optional().default('office-business'),
  budget: z.string().max(100).optional().or(z.literal('')),
  warranty: z.string().max(100).optional().or(z.literal('')),
  delivery: z.string().max(100).optional().or(z.literal('')),
  quantity: z.union([z.number().int().positive(), z.string().regex(/^\d+$/)]).optional().default(1),
  components: z.record(z.any()).optional().default({}),
  specialRequirements: z.string().max(2000).optional().or(z.literal('')),
  gstin: z.string().max(20).optional().or(z.literal('')),
  website: z.string().optional().or(z.literal('')),
});

export const LeadSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100).optional(),
  contactName: z.string().min(2, 'Contact person name must be at least 2 characters').max(100).optional(),
  companyName: z.string().max(100).optional().or(z.literal('')),
  phone: z.string().min(10, 'Valid 10-digit phone number is required').max(15),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  serviceCategory: z.string().max(100).optional().default('General Inquiry'),
  requirementType: z.string().max(100).optional(),
  projectDetails: z.string().max(2000).optional(),
  productId: z.string().max(100).optional(),
  items: z.array(z.any()).optional(),
  subject: z.string().max(200).optional(),
  message: z.string().min(3, 'Message must be at least 3 characters').max(2000).optional(),
  source: z.string().max(50).optional().default('contact_page'),
  website: z.string().optional().or(z.literal('')),
}).refine((data) => data.name || data.contactName, {
  message: 'Name or Contact Person is required',
  path: ['name'],
}).refine((data) => data.message || data.projectDetails || data.productId || (data.items && data.items.length > 0), {
  message: 'Message or Project Details is required',
  path: ['message'],
});

export const B2BLeadSchema = z.object({
  companyName: z.string().min(2, 'Company / Organization name must be at least 2 characters').max(100),
  contactName: z.string().min(2, 'Contact person name must be at least 2 characters').max(100),
  email: z.string().email('Valid work email address is required'),
  phone: z.string().regex(/^\d{10}$/, 'Phone number must be exactly 10 digits'),
  requirementType: z.string().min(1, 'Please select a requirement type'),
  projectDetails: z.string().min(10, 'Project details must be at least 10 characters').max(2000),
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
  adminNotes: z.string().max(1000).optional().or(z.literal('')),
  pdfDriveUrl: z.string().max(1000).optional().or(z.literal('')),
  assignee: z.string().max(100).optional().or(z.literal('')),
  notifyCustomer: z.boolean().optional().default(true),
  notify: z.boolean().optional(),
});
