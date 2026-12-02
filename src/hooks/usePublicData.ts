import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { publicApi } from '../services/publicApi';
import { fallbackClinic } from '../config/fallbacks';
import type { AppointmentRequest, Doctor, PageKey, Section } from '../types';

const FIVE_MIN = 5 * 60 * 1000;

export const publicKeys = {
  site: ['public', 'site'] as const,
  page: (key: PageKey) => ['public', 'page', key] as const,
  specialties: ['public', 'specialties'] as const,
  specialty: (slug: string) => ['public', 'specialty', slug] as const,
  services: (filters?: object) => ['public', 'services', filters ?? {}] as const,
  service: (slug: string) => ['public', 'service', slug] as const,
  doctors: (specialtyId?: number) => ['public', 'doctors', specialtyId ?? 'all'] as const,
  doctor: (slug: string) => ['public', 'doctor', slug] as const,
  doctorServices: (doctorId: number, specialtyId?: number) => ['public', 'doctor-services', doctorId, specialtyId ?? 'all'] as const,
  availability: (doctorId: number, date: string, serviceId?: number) => ['public', 'availability', doctorId, date, serviceId ?? 0] as const,
  testimonials: ['public', 'testimonials'] as const,
  gallery: ['public', 'gallery'] as const,
};

/** Clinic settings + navigation, with a minimal fallback so the layout still renders if the API is down. */
export function useSite() {
  const query = useQuery({ queryKey: publicKeys.site, queryFn: publicApi.getSite, staleTime: FIVE_MIN });
  return {
    ...query,
    clinic: query.data?.clinic ?? fallbackClinic,
    navigation: query.data?.navigation ?? [],
    isFallback: !query.data,
  };
}

/** Backwards-compatible alias used across the app. */
export const useClinic = useSite;

/** All active sections of a page, plus a lookup by section key and the page's SEO settings. */
export function usePage(pageKey: PageKey) {
  const query = useQuery({ queryKey: publicKeys.page(pageKey), queryFn: () => publicApi.getPage(pageKey), staleTime: FIVE_MIN });
  const sections = useMemo(() => query.data?.sections ?? [], [query.data]);
  const byKey = useMemo(() => {
    const map = new Map(sections.map((s) => [s.sectionKey, s]));
    return (key: string): Section | undefined => map.get(key);
  }, [sections]);
  return { ...query, sections, section: byKey, seo: query.data?.seo };
}

export function useSpecialties() {
  return useQuery({ queryKey: publicKeys.specialties, queryFn: publicApi.getSpecialties, staleTime: FIVE_MIN });
}

export function useSpecialty(slug: string | undefined) {
  return useQuery({
    queryKey: publicKeys.specialty(slug ?? ''),
    queryFn: () => publicApi.getSpecialty(slug as string),
    enabled: Boolean(slug),
    staleTime: FIVE_MIN,
  });
}

export function useServices(filters?: { specialtyId?: number; doctorId?: number }) {
  return useQuery({ queryKey: publicKeys.services(filters), queryFn: () => publicApi.getServices(filters), staleTime: FIVE_MIN });
}

export function useService(slug: string | undefined) {
  return useQuery({
    queryKey: publicKeys.service(slug ?? ''),
    queryFn: () => publicApi.getService(slug as string),
    enabled: Boolean(slug),
    staleTime: FIVE_MIN,
  });
}

/**
 * `fresh`: always refetch on mount (the booking page shows fees, which must never come from a saved copy).
 * Pair with `isFetchedAfterMount` to hold the list back until the fresh response arrives.
 */
const FRESH = { staleTime: 0, refetchOnMount: 'always' } as const;

export function useDoctors(specialtyId?: number, opts?: { fresh?: boolean }) {
  return useQuery({
    queryKey: publicKeys.doctors(specialtyId),
    queryFn: () => publicApi.getDoctors(specialtyId),
    staleTime: FIVE_MIN,
    ...(opts?.fresh ? FRESH : {}),
  });
}

export function useDoctor(slug: string | undefined) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: publicKeys.doctor(slug ?? ''),
    queryFn: () => publicApi.getDoctorBySlug(slug as string),
    enabled: Boolean(slug),
    staleTime: FIVE_MIN,
    // The list and the profile share the Doctor shape: show the cached list entry instantly while the profile loads.
    placeholderData: () => queryClient.getQueryData<Doctor[]>(publicKeys.doctors())?.find((d) => d.slug === slug),
  });
}

export function useDoctorServices(doctorId: number | undefined, specialtyId?: number, opts?: { fresh?: boolean }) {
  return useQuery({
    queryKey: publicKeys.doctorServices(doctorId ?? 0, specialtyId),
    queryFn: () => publicApi.getDoctorServices(doctorId as number, specialtyId),
    enabled: Boolean(doctorId),
    staleTime: FIVE_MIN,
    ...(opts?.fresh ? FRESH : {}),
  });
}

/** A doctor's availability for a date, sized for the selected service's duration. */
export function useAvailability(doctorId: number | undefined, date: string | undefined, serviceId?: number) {
  return useQuery({
    queryKey: publicKeys.availability(doctorId ?? 0, date ?? '', serviceId),
    queryFn: () => publicApi.getDoctorAvailability(doctorId as number, date as string, serviceId),
    enabled: Boolean(doctorId && date),
    // Unlimited shared slots don't change when someone books, so keep them for 5 minutes (instant when revisiting a
    // date); slots that can fill up (reserved or capped) refresh after 30 seconds.
    staleTime: (query) => (query.state.data?.slotsLimited === false ? FIVE_MIN : 30 * 1000),
  });
}

export function useTestimonials() {
  return useQuery({ queryKey: publicKeys.testimonials, queryFn: publicApi.getTestimonials, staleTime: FIVE_MIN });
}

export function useGallery() {
  return useQuery({ queryKey: publicKeys.gallery, queryFn: publicApi.getGallery, staleTime: FIVE_MIN });
}

export function useBookAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AppointmentRequest) => publicApi.requestAppointment(payload),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['public', 'availability'] });
    },
  });
}

/**
 * Warm the cache for a detail page before the visitor clicks (call on hover / focus / touch). Already-fresh data is
 * not refetched, so calling it repeatedly is cheap.
 */
export function usePrefetchPublic() {
  const queryClient = useQueryClient();
  return useMemo(
    () => ({
      doctor: (slug: string) =>
        void queryClient.prefetchQuery({ queryKey: publicKeys.doctor(slug), queryFn: () => publicApi.getDoctorBySlug(slug), staleTime: FIVE_MIN }),
      service: (slug: string) =>
        void queryClient.prefetchQuery({ queryKey: publicKeys.service(slug), queryFn: () => publicApi.getService(slug), staleTime: FIVE_MIN }),
      specialty: (slug: string) =>
        void queryClient.prefetchQuery({ queryKey: publicKeys.specialty(slug), queryFn: () => publicApi.getSpecialty(slug), staleTime: FIVE_MIN }),
    }),
    [queryClient],
  );
}
