import React from 'react';
import { createContext, use, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import Fuse from 'fuse.js';
import type { KycApplication, KycStatus } from './types';
import { useAuth } from './auth';

export function useKyc() {
  const ctx = use(KycContext);
  if (!ctx) throw new Error('useKyc must be used inside KycProvider');
  return ctx;
}

interface KycContextValue {
  items: KycApplication[];
  filtered: KycApplication[];
  search: string;
  countryFilter: string;
  statusFilter: KycStatus | 'all';
  setSearch: (value: string) => void;
  setCountryFilter: (value: string) => void;
  setStatusFilter: (value: KycStatus | 'all') => void;
  create: (input: Omit<KycApplication, 'id' | 'status'>) => void;
  approve: (id: string) => void;
  reject: (id: string) => void;
  validate: (id: string, override: boolean) => void;
}

export const KycContext = createContext<KycContextValue | undefined>(undefined);

const demoData: KycApplication[] = [
  {
    id: '1',
    username: 'alice01',
    first_name: 'Alice',
    last_name: 'Johnson',
    document_country: 'USA',
    document_image_ocr: 'Passport USA Alice Johnson 123456789',
    deposited: 5000,
    status: 'new',
  },
  {
    id: '2',
    username: 'bob10k',
    first_name: 'Bob',
    last_name: 'Smith',
    document_country: 'Germany',
    document_image_ocr: 'German identity card Bob Smith DE-999',
    deposited: 15000,
    status: 'new',
  },
  {
    id: '3',
    username: 'carla-super',
    first_name: 'Carla',
    last_name: 'Lopez',
    document_country: 'Spain',
    document_image_ocr: 'Passport ES Carla Lopez AA7788',
    deposited: 22000,
    status: 'pending_supervisor',
    rejectedBy: 'employee',
  },
];

let idCounter = demoData.length + 1;

export function KycProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<KycApplication[]>(demoData);
  const [search, setSearch] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<KycStatus | 'all'>('all');
  const { user } = useAuth();

  useEffect(() => {
    setSearch('');
    setCountryFilter('');
    setStatusFilter('all');
  }, [user?.username ?? null, user?.role ?? null]);

  const create = (input: Omit<KycApplication, 'id' | 'status'>) => {
    const next: KycApplication = {
      ...input,
      id: String(idCounter++),
      status: 'new',
    };
    setItems((prev) => [next, ...prev]);
  };

  const approve = (id: string) => {
    if (!user) return;
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'approved', rejectedBy: undefined } : item,
      ),
    );
  };

  const reject = (id: string) => {
    if (!user) return;
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (user.role === 'employee' && item.deposited > 10000) {
          return { ...item, status: 'pending_supervisor', rejectedBy: 'employee' };
        }
        return { ...item, status: 'rejected', rejectedBy: user.role };
      }),
    );
  };

  const validate = (id: string, override: boolean) => {
    if (!user || user.role !== 'supervisor') return;
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (override) {
          return { ...item, status: 'approved', rejectedBy: undefined };
        }
        return { ...item, status: 'rejected', rejectedBy: 'supervisor' };
      }),
    );
  };

  const filtered = useMemo(() => {
    let current = items;

    if (countryFilter) {
      current = current.filter(
        (item) => item.document_country.toLowerCase() === countryFilter.toLowerCase(),
      );
    }

    if (statusFilter !== 'all') {
      current = current.filter((item) => item.status === statusFilter);
    }

    if (!search.trim()) return current;

    const fuse = new Fuse(current, {
      threshold: 0.4,
      keys: ['username', 'first_name', 'last_name', 'document_image_ocr'],
    });

    return fuse.search(search.trim()).map((r) => r.item);
  }, [items, search, countryFilter, statusFilter]);

  return (
    <KycContext.Provider
      value={{
        items,
        filtered,
        search,
        countryFilter,
        statusFilter,
        setSearch,
        setCountryFilter,
        setStatusFilter,
        create,
        approve,
        reject,
        validate,
      }}
    >
      {children}
    </KycContext.Provider>
  );
}


