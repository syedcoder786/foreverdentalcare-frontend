/** Mirrors the backend's consistent response envelope. */
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string>;
  timestamp: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export type AppointmentStatus = 'PAYMENT_PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
/** ONLINE: consultation fee paid on the website (offers apply). AT_CLINIC: everything paid at the visit. */
export type PaymentMethod = 'ONLINE' | 'AT_CLINIC';
export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUNDED' | 'REFUND_DUE';
export type Gender = 'FEMALE' | 'MALE' | 'UNSPECIFIED';
export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY';
export type PageKey = 'HOME' | 'ABOUT' | 'DOCTORS' | 'SPECIALTIES' | 'SERVICES' | 'CONTACT' | 'BOOK';

// ---------------------------------------------------------------- catalogue

export interface SpecialtyRef {
  id: number;
  name: string;
  slug: string;
}

export interface Specialty extends SpecialtyRef {
  description?: string;
  icon?: string;
  imageUrl?: string;
  displayOrder: number;
  active: boolean;
  doctorCount: number;
  serviceCount: number;
}

export interface DoctorSummary {
  id: number;
  fullName: string;
  slug: string;
  professionalTitle?: string;
}

/** A treatment's time-limited offer. Dates are clinic-local and inclusive; startsAt/endsAt drive the countdown. */
export interface ServiceOffer {
  percent: number;
  startDate: string;
  endDate: string;
  startsAt: string;
  endsAt: string;
  status: 'SCHEDULED' | 'ACTIVE' | 'ENDED';
}

export interface DentalService {
  id: number;
  name: string;
  slug: string;
  description: string;
  details: string[];
  icon?: string;
  imageUrl?: string;
  /** The treatment's own fee (separate from the doctor's consultation fee). */
  consultationFee?: number | null;
  offer?: ServiceOffer | null;
  estimatedDuration: number;
  displayOrder: number;
  active: boolean;
  specialty: SpecialtyRef;
  doctors: DoctorSummary[];
}

export interface ServiceRef {
  id: number;
  name: string;
  slug: string;
  specialtyId: number;
  specialtyName: string;
  estimatedDuration: number;
  consultationFee?: number | null;
  active: boolean;
  offer?: ServiceOffer | null;
}

export interface Qualification {
  degree: string;
  institution?: string;
  year?: string;
}

export interface DaySchedule {
  dayOfWeek: DayOfWeek;
  active: boolean;
  startTime: string;
  endTime: string;
  breakStartTime?: string | null;
  breakEndTime?: string | null;
  slotDurationMinutes: number;
}

export interface Doctor {
  id: number;
  fullName: string;
  slug: string;
  professionalTitle: string;
  gender: Gender;
  profileImageUrl?: string;
  shortBio?: string;
  biography?: string;
  qualifications: Qualification[];
  registrationNumber?: string;
  registrationAuthority?: string;
  credentialsVerified: boolean;
  experienceYears?: number | null;
  consultationFee?: number | null;
  featured: boolean;
  specialties: SpecialtyRef[];
  services: ServiceRef[];
  weekly: DaySchedule[];
}

export interface AdminDoctor extends Doctor {
  displayOrder: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SpecialtyDetail {
  specialty: Specialty;
  doctors: Doctor[];
  services: DentalService[];
}

export interface ServiceDetail {
  service: DentalService;
  doctors: Doctor[];
}

// ---------------------------------------------------------------- scheduling

export interface SlotView {
  time: string;
  endTime: string;
  available: boolean;
}

export interface DayAvailability {
  doctorId: number;
  date: string;
  open: boolean;
  reason?: string;
  startTime?: string;
  endTime?: string;
  breakStartTime?: string;
  breakEndTime?: string;
  slotDurationMinutes?: number;
  appointmentMinutes?: number;
  slots: SlotView[];
  /** true: slots can fill up (reserved or capped). false: bookings never change the day, so it is cached longer. */
  slotsLimited?: boolean;
}

export type SlotStatus = 'AVAILABLE' | 'BOOKED' | 'BLOCKED' | 'PAST';

export interface BlockView {
  id: number;
  doctorId?: number;
  doctorName?: string;
  clinicWide: boolean;
  date: string;
  startTime?: string;
  endTime?: string;
  reason?: string;
}

export interface SpecialHours {
  id?: number;
  date: string;
  startTime: string;
  endTime: string;
  breakStartTime?: string | null;
  breakEndTime?: string | null;
  slotDurationMinutes: number;
  note?: string;
}

export interface DoctorSchedule {
  doctorId: number;
  weekly: DaySchedule[];
  specialHours: SpecialHours[];
  upcomingBlocks: BlockView[];
}

export interface DoctorRef {
  id: number;
  fullName: string;
  slug: string;
  professionalTitle: string;
}

export interface AdminDaySchedule {
  doctor: DoctorRef;
  date: string;
  open: boolean;
  reason?: string;
  startTime?: string;
  endTime?: string;
  breakStartTime?: string;
  breakEndTime?: string;
  slotDurationMinutes?: number;
  slots: { time: string; endTime: string; status: SlotStatus; appointmentId?: number }[];
  appointments: Appointment[];
  blocks: BlockView[];
}

export interface WeeklyDay extends DaySchedule {
  doctorId: number;
}

export interface CalendarRange {
  from: string;
  to: string;
  doctors: DoctorRef[];
  appointments: Appointment[];
  blocks: BlockView[];
  weeklyHours: WeeklyDay[];
}

// ---------------------------------------------------------------- clinic & content

export interface ClinicSettings {
  clinicName: string;
  address: string;
  phone: string;
  whatsappNumber?: string;
  email?: string;
  mapEmbedUrl?: string;
  openingTime: string;
  closingTime: string;
  breakStartTime?: string;
  breakEndTime?: string;
  workingDays: DayOfWeek[];
  slotDurationMinutes: number;
  bookingWindowDays: number;
  timezone: string;
  logoUrl?: string;
  tagline?: string;
  headerCtaText?: string;
  footerDescription?: string;
  copyrightText?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  youtubeUrl?: string;
  googleReviewsUrl?: string;
  /** Google Maps share link (e.g. https://maps.app.goo.gl/...), used for "Get directions". */
  mapLinkUrl?: string;
  /** Percent off the consultation fee (treatment / doctor fee) on a patient's first appointment booked online. */
  firstVisitDiscountPercent?: number | null;
  firstVisitOfferEnabled?: boolean;
  /** true: one patient per slot (a booked slot disappears). false: slots stay open after booking. */
  reserveBookedSlots?: boolean;
  /** Shared slots only: most patients per doctor per slot. null = no limit. */
  maxBookingsPerSlot?: number | null;
}

export type ClinicSettingsPayload = Omit<ClinicSettings, 'timezone'>;

export interface NavigationItem {
  id?: number;
  label: string;
  url: string;
  displayOrder?: number;
  active: boolean;
  openInNewTab: boolean;
}

export interface Site {
  clinic: ClinicSettings;
  navigation: NavigationItem[];
}

export interface SectionItem {
  icon?: string;
  title?: string;
  text?: string;
  imageUrl?: string;
}

export interface Section {
  id: number;
  pageKey: PageKey;
  sectionKey: string;
  core: boolean;
  title?: string;
  subtitle?: string;
  body?: string;
  imageUrl?: string;
  primaryButtonLabel?: string;
  primaryButtonUrl?: string;
  secondaryButtonLabel?: string;
  secondaryButtonUrl?: string;
  items: SectionItem[];
  displayOrder: number;
  active: boolean;
  updatedAt?: string;
}

export type SectionPayload = Partial<Omit<Section, 'id' | 'pageKey' | 'core' | 'updatedAt'>>;

export interface Seo {
  pageKey: PageKey;
  metaTitle?: string;
  metaDescription?: string;
  ogImageUrl?: string;
  indexable: boolean;
}

export interface PageContent {
  pageKey: PageKey;
  sections: Section[];
  seo: Seo;
}

export interface Testimonial {
  id: number;
  patientName: string;
  context?: string;
  quote: string;
  rating?: number | null;
  consentConfirmed: boolean;
  published: boolean;
  displayOrder: number;
  createdAt: string;
}

export interface GalleryImage {
  id: number;
  imageUrl: string;
  caption?: string;
  category?: string;
  displayOrder: number;
  active: boolean;
  createdAt: string;
}

// ---------------------------------------------------------------- appointments

export interface AppointmentRequest {
  fullName: string;
  phone: string;
  email?: string;
  serviceId: number;
  doctorId: number;
  appointmentDate: string;
  appointmentTime: string;
  message?: string;
  consent: boolean;
}

export interface BookingConfirmation {
  referenceId: number;
  status: AppointmentStatus;
  serviceName: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  endTime: string;
  /** Doctor's consultation fee at booking time; null = discussed at consultation. */
  consultationFee?: number | null;
  /** Set when this appointment carries the online first-visit discount (on the consultation fee). */
  firstVisitDiscountPercent?: number | null;
  /** Treatment's own fee at booking time. */
  treatmentFee?: number | null;
  /** Treatment offer percent covering the appointment date. */
  treatmentDiscountPercent?: number | null;
  /** Total after both discounts. */
  finalFee?: number | null;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  /** Amount paid online (consultation fee after the first-visit discount). */
  amountPaid?: number | null;
  razorpayPaymentId?: string | null;
  /** Set while the booking is PAYMENT_PENDING: open Razorpay Checkout with it. */
  checkout?: PaymentCheckout | null;
}

/** What the browser needs to open Razorpay Checkout for a held booking. */
export interface PaymentCheckout {
  appointmentId: number;
  keyId: string;
  orderId: string;
  /** Paise. */
  amount: number;
  currency: string;
  /** The held slot is released at this time if payment isn't completed. */
  expiresAt: string;
  clinicName: string;
  description: string;
  prefillName?: string;
  prefillPhone?: string;
  prefillEmail?: string;
}

export interface RazorpaySuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface Appointment {
  id: number;
  patient: { id: number; fullName: string; phone: string; email?: string };
  service: { id: number; name: string; estimatedDuration: number; specialtyId: number; specialtyName: string };
  doctor: { id: number; fullName: string; slug: string };
  appointmentDate: string;
  appointmentTime: string;
  endTime: string;
  status: AppointmentStatus;
  message?: string;
  allowedTransitions: AppointmentStatus[];
  reschedulable: boolean;
  createdAt: string;
  updatedAt: string;
  /** Doctor's consultation fee at booking time; null = discussed at consultation. */
  consultationFee?: number | null;
  /** Set when this appointment carries the online first-visit discount (on the consultation fee). */
  firstVisitDiscountPercent?: number | null;
  /** Treatment's own fee at booking time. */
  treatmentFee?: number | null;
  /** Treatment offer percent covering the appointment date. */
  treatmentDiscountPercent?: number | null;
  /** Total after both discounts. */
  finalFee?: number | null;
  onlineBooking?: boolean;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  /** Amount paid online (consultation fee after the first-visit discount). */
  amountPaid?: number | null;
  razorpayPaymentId?: string | null;
  paidAt?: string | null;
  /** While PAYMENT_PENDING: when the held slot is released. */
  paymentExpiresAt?: string | null;
}

export interface DoctorStats {
  doctorId: number;
  doctorName: string;
  pending: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  total: number;
  today: number;
}

export interface AuditLog {
  id: number;
  adminEmail: string;
  action: string;
  entityType: string;
  entityId?: string;
  summary?: string;
  createdAt: string;
}

export interface Dashboard {
  totalAppointments: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  todaysAppointments: number;
  totalDoctors: number;
  totalSpecialties: number;
  totalServices: number;
  today: string;
  todaysSchedule: Appointment[];
  byDoctor: DoctorStats[];
  recentActivity: AuditLog[];
}

export interface Patient {
  id: number;
  fullName: string;
  phone: string;
  email?: string;
  createdAt: string;
  appointmentCount: number;
}

export interface PatientDetail {
  patient: Patient;
  appointments: Appointment[];
}

export interface AdminProfile {
  id: number;
  name: string;
  email: string;
  role: 'ADMIN';
}

export interface AuthPayload {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
  admin: AdminProfile;
}

export interface AppointmentFilters {
  search?: string;
  status?: AppointmentStatus | '';
  doctorId?: number | '';
  specialtyId?: number | '';
  date?: string;
  page?: number;
  size?: number;
  sortBy?: 'appointmentDate' | 'createdAt' | 'status' | 'patientName' | 'doctorName';
  sortDir?: 'asc' | 'desc';
}

export interface ServicePayload {
  name: string;
  slug?: string;
  specialtyId: number;
  description: string;
  details: string[];
  icon?: string;
  imageUrl?: string;
  consultationFee?: number | null;
  offerDiscountPercent?: number | null;
  offerStartDate?: string | null;
  offerEndDate?: string | null;
  estimatedDuration: number;
  displayOrder?: number;
  active?: boolean;
  doctorIds?: number[];
}

export interface SpecialtyPayload {
  name: string;
  slug?: string;
  description?: string;
  icon?: string;
  imageUrl?: string;
  displayOrder?: number;
  active?: boolean;
}

export interface DoctorPayload {
  fullName: string;
  slug?: string;
  professionalTitle: string;
  gender: Gender;
  profileImageUrl?: string;
  shortBio?: string;
  biography?: string;
  qualifications: Qualification[];
  registrationNumber?: string;
  registrationAuthority?: string;
  credentialsVerified: boolean;
  experienceYears?: number | null;
  consultationFee?: number | null;
  displayOrder?: number;
  active?: boolean;
  featured?: boolean;
  specialtyIds: number[];
  serviceIds: number[];
}

export interface BlockPayload {
  date: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  reason?: string;
}

export interface AdminAppointmentPayload {
  doctorId: number;
  serviceId: number;
  appointmentDate: string;
  appointmentTime: string;
  fullName: string;
  phone: string;
  email?: string;
  message?: string;
}

// ---------- Patient sign-in (WhatsApp code) ----------

export interface PatientProfile {
  id: number;
  fullName: string;
  phone: string;
  email?: string;
  whatsappOptIn: boolean;
  createdAt: string;
}

export interface PatientAuthPayload {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  patient: PatientProfile;
}

export interface OtpSent {
  phone: string;
  maskedPhone: string;
  expiresInSeconds: number;
  resendAfterSeconds: number;
}

export interface OtpVerifyResult {
  newPatient: boolean;
  signupToken?: string;
  auth?: PatientAuthPayload;
}

export interface PatientAppointment {
  id: number;
  status: AppointmentStatus;
  serviceName: string;
  doctorName: string;
  doctorSlug: string;
  appointmentDate: string;
  appointmentTime: string;
  endTime: string;
  message?: string;
  createdAt: string;
  /** Doctor's consultation fee at booking time; null = discussed at consultation. */
  consultationFee?: number | null;
  /** Set when this appointment carries the online first-visit discount (on the consultation fee). */
  firstVisitDiscountPercent?: number | null;
  /** Treatment's own fee at booking time. */
  treatmentFee?: number | null;
  /** Treatment offer percent covering the appointment date. */
  treatmentDiscountPercent?: number | null;
  /** Total after both discounts. */
  finalFee?: number | null;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  /** Amount paid online (consultation fee after the first-visit discount). */
  amountPaid?: number | null;
  /** While PAYMENT_PENDING: when the held slot is released. */
  paymentExpiresAt?: string | null;
}

export interface PatientBookingRequest {
  serviceId: number;
  doctorId?: number;
  appointmentDate: string;
  appointmentTime: string;
  message?: string;
  consent: boolean;
  paymentMethod?: PaymentMethod;
}

// ---------- Admin: online payments (Razorpay) ----------

export interface PaymentSettings {
  enabled: boolean;
  razorpayKeyId?: string | null;
  keySecretSet: boolean;
  keySecretLast4?: string | null;
  webhookSecretSet: boolean;
  /** Switched on and has keys: patients can pay online. */
  ready: boolean;
  testMode: boolean;
  updatedAt: string;
}

export interface PaymentSettingsPayload {
  enabled: boolean;
  razorpayKeyId: string;
  /** Empty = keep the saved one. */
  razorpayKeySecret: string;
  /** Empty = keep the saved one. */
  razorpayWebhookSecret: string;
}

// ---------- Admin: WhatsApp Cloud API settings ----------

export interface WhatsAppSettings {
  enabled: boolean;
  phoneNumberId?: string;
  businessAccountId?: string;
  accessTokenSet: boolean;
  accessTokenLast4?: string;
  otpTemplateName?: string;
  otpTemplateLanguage: string;
  defaultCountryCode: string;
  ready: boolean;
  updatedAt?: string;
}

export interface WhatsAppSettingsPayload {
  enabled: boolean;
  phoneNumberId: string;
  businessAccountId: string;
  /** Empty keeps the saved token. */
  accessToken: string;
  otpTemplateName: string;
  otpTemplateLanguage: string;
  defaultCountryCode: string;
}

// ---------- Admin: WhatsApp message templates & campaigns ----------

export type TemplatePurpose =
  | 'APPOINTMENT_CONFIRMED'
  | 'APPOINTMENT_RECEIVED'
  | 'APPOINTMENT_CANCELLED'
  | 'APPOINTMENT_RESCHEDULED'
  | 'APPOINTMENT_COMPLETED'
  | 'MARKETING';

export type TemplateParamSource =
  | 'PATIENT_NAME'
  | 'PATIENT_FIRST_NAME'
  | 'PATIENT_PHONE'
  | 'SERVICE_NAME'
  | 'DOCTOR_NAME'
  | 'APPOINTMENT_DATE'
  | 'APPOINTMENT_TIME'
  | 'BOOKING_REFERENCE'
  | 'PAYMENT_MODE'
  | 'AMOUNT_PAID_ONLINE'
  | 'AMOUNT_DUE_AT_CLINIC'
  | 'CLINIC_NAME'
  | 'CLINIC_PHONE'
  | 'CLINIC_ADDRESS'
  | 'MAP_LINK'
  | 'CLINIC_HOURS'
  | 'CUSTOM_TEXT';

export interface TemplateParam {
  source: TemplateParamSource;
  text?: string | null;
}

export interface WhatsAppTemplate {
  id: number;
  purpose: TemplatePurpose;
  label: string;
  enabled: boolean;
  templateName?: string;
  templateLanguage: string;
  headerParams: TemplateParam[];
  bodyParams: TemplateParam[];
  buttonParams: TemplateParam[];
  headerMediaUrl?: string;
  /** Clinic number for messages sent to the clinic (Appointment received). */
  recipientPhone?: string;
  updatedAt?: string;
}

export interface WhatsAppTemplatePayload {
  /** Only used when adding. */
  purpose?: TemplatePurpose;
  label?: string;
  enabled: boolean;
  templateName: string;
  templateLanguage: string;
  headerParams: TemplateParam[];
  bodyParams: TemplateParam[];
  buttonParams: TemplateParam[];
  headerMediaUrl?: string;
  recipientPhone?: string;
}

/** A template name saved by the admin for reuse. */
export interface WhatsAppTemplateName {
  id: number;
  name: string;
  language: string;
  inUse: boolean;
}

export interface MetaTemplate {
  name: string;
  language: string;
  status: string;
  category: string;
  headerFormat?: string | null;
  headerText?: string | null;
  headerParams: number;
  bodyText: string;
  bodyParams: number;
  footerText?: string | null;
  buttons: Array<{ index: number; type: string; text: string; needsValue: boolean }>;
}

export interface WhatsAppCampaign {
  id: number;
  templateLabel: string;
  status: 'SENDING' | 'COMPLETED' | 'FAILED';
  total: number;
  sent: number;
  failed: number;
  createdBy?: string;
  createdAt: string;
  finishedAt?: string;
}

/* ---------- Admin -> Database ---------- */

export type SslMode = 'disable' | 'allow' | 'prefer' | 'require' | 'verify-ca' | 'verify-full';

export interface DatabaseConnectionPayload {
  host: string;
  port: number;
  database: string;
  username: string;
  /** Empty keeps the saved password of the same host and user. */
  password: string;
  schema: string;
  sslMode: SslMode;
}

export interface DatabaseStatus {
  source: 'ADMIN_PANEL' | 'ENVIRONMENT';
  host?: string;
  port?: number;
  database?: string;
  username?: string;
  schema?: string;
  sslMode?: SslMode;
  jdbcUrl?: string;
  connected: boolean;
  error?: string;
  serverVersion?: string;
  currentSchema?: string;
  schemaVersion?: string;
  activeConnections?: number;
  totalConnections?: number;
  maxConnections?: number;
  configFile?: string;
  savedAt?: string;
  savedBy?: string;
  environmentJdbcUrl?: string;
}

export interface DatabaseTestResult {
  serverVersion?: string;
  database?: string;
  schemaWillBeCreated: boolean;
  schemaVersion?: string;
  pendingMigrations: number;
  admins?: number;
  patients?: number;
  appointments?: number;
  doctors?: number;
  errors: string[];
  warnings: string[];
  sameAsCurrent: boolean;
}

export interface DatabaseSwitchResult {
  message: string;
  tablesCopied?: number;
  rowsCopied?: number;
  signInAgain: boolean;
}

/* ---------- Admin -> Image storage ---------- */

export type StorageProvider = 'local' | 'cloudinary';

export interface CloudinaryPayload {
  cloudName: string;
  apiKey: string;
  /** Empty keeps the saved secret of the same cloud and API key. */
  apiSecret: string;
  folder: string;
}

export interface StorageStatus {
  source: 'ADMIN_PANEL' | 'ENVIRONMENT';
  provider: StorageProvider;
  cloudName?: string;
  apiKey?: string;
  folder?: string;
  /** CLOUDINARY_URL with the secret hidden. */
  cloudinaryUrl?: string;
  uploadDir?: string;
  configFile?: string;
  savedAt?: string;
  savedBy?: string;
  environmentProvider?: StorageProvider;
  environmentCloudName?: string;
}

export interface StorageTestResult {
  cloudName: string;
  folder?: string;
  plan?: string;
  storageBytes?: number;
  resources?: number;
  creditsUsedPercent?: number;
  sameAsCurrent: boolean;
}

export interface StorageSaveResult {
  message: string;
}
