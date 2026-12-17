import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  rememberMe: z.boolean().default(false),
});

export const registerSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must include one capital letter')
    .regex(/[0-9]/, 'Password must include one number'),
  discipline: z.enum(['crossfit', 'powerlifting', 'running', 'hyrox', 'bodybuilding', 'all']),
  termsAccepted: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the terms and safety rules' }),
  }),
});

export const shippingAddressSchema = z.object({
  fullName: z.string().min(3, 'Full name is required'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().min(10, 'Please enter a valid phone number'),
  addressLine1: z.string().min(5, 'Street address is required'),
  addressLine2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State / Province is required'),
  postalCode: z.string().min(4, 'Valid postal code is required'),
  country: z.string().min(2, 'Country is required'),
  facilityType: z.enum(['residential', 'training_gym', 'clinical_facility']),
  deliveryGateCode: z.string().optional(),
});

export const paymentSchema = z.object({
  cardNumber: z
    .string()
    .min(15, 'Card number must be 15 or 16 digits')
    .max(19, 'Invalid card number')
    .regex(/^[0-9\s]+$/, 'Use numbers only for the card number'),
  cardHolder: z.string().min(3, 'Cardholder name is required'),
  expiry: z
    .string()
    .regex(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/, 'Expiry date must be in MM/YY format'),
  cvv: z.string().regex(/^[0-9]{3,4}$/, 'CVV must be 3 or 4 digits'),
});

export const newsletterSchema = z.object({
  email: z.string().email('Please enter a valid email for updates'),
});

export const reviewSchema = z.object({
  rating: z.number().min(1, 'Rating is required').max(5),
  title: z.string().min(4, 'Title must be at least 4 characters'),
  content: z.string().min(15, 'Review must be at least 15 characters'),
  authorName: z.string().min(2, 'Name is required'),
  athleteTier: z.string().default('Verified Athlete'),
});

export const contactSchema = z.object({
  name: z.string().min(2, 'Your name is required'),
  email: z.string().email('Please enter a valid email address'),
  department: z.enum(['order_support', 'sports_physiology', 'wholesale', 'press']),
  batchNumber: z.string().optional(),
  message: z.string().min(10, 'Message must be at least 10 characters'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ShippingAddressFormData = z.infer<typeof shippingAddressSchema>;
export type PaymentFormData = z.infer<typeof paymentSchema>;
export type ReviewFormData = z.infer<typeof reviewSchema>;
export type ContactFormData = z.infer<typeof contactSchema>;

