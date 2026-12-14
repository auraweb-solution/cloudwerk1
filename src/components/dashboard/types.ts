import type { Tables } from '@/integrations/supabase/helpers';

export type DashboardTab = 'overview' | 'files' | 'phone' | 'music' | 'shares' | 'customers' | 'branding' | 'email' | 'account';

export type FileRow = Tables<'files'>;

export type PlayHandler = (file: FileRow, queue: FileRow[]) => void;
