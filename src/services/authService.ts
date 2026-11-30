import { Address, Customer } from '../types/models';

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  surname: string;
  phone: string;
  memberSince: string;
  tier: 'Squad Member' | 'Vault Collector';
  savedAddresses: Address[];
}

const SESSION_KEY = 'kitlocker_auth_session_v1';

/**
 * Auth Integration Boundary.
 * Designed so Supabase Auth, Auth0, or a custom JWT backend can be dropped in cleanly.
 */
export const authService = {
  getSession(): AuthUser | null {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  },

  async signIn(email: string, _password: string): Promise<AuthUser> {
    await new Promise((r) => setTimeout(r, 350));
    const first = email.split('@')[0]?.split('.')[0] || 'Jordan';
    const capitalized = first.charAt(0).toUpperCase() + first.slice(1);
    const user: AuthUser = {
      id: `usr_${Math.random().toString(36).slice(2, 10)}`,
      email,
      firstName: capitalized,
      surname: 'Morrison',
      phone: '+27 82 555 0194',
      memberSince: '2025',
      tier: 'Vault Collector',
      savedAddresses: [
        {
          id: 'addr_default_1',
          label: 'Home — Johannesburg',
          streetAddress: '42 Tyrwhitt Avenue',
          suburb: 'Rosebank',
          city: 'Johannesburg',
          province: 'Gauteng',
          postalCode: '2196',
          country: 'South Africa',
          isDefault: true,
        },
      ],
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  },

  async register(input: {
    email: string;
    firstName: string;
    surname: string;
    phone: string;
    password: string;
  }): Promise<AuthUser> {
    await new Promise((r) => setTimeout(r, 350));
    const user: AuthUser = {
      id: `usr_${Math.random().toString(36).slice(2, 10)}`,
      email: input.email,
      firstName: input.firstName,
      surname: input.surname,
      phone: input.phone || '+27 82 000 0000',
      memberSince: '2026',
      tier: 'Squad Member',
      savedAddresses: [],
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  },

  async requestPasswordReset(_email: string): Promise<{ sent: boolean }> {
    await new Promise((r) => setTimeout(r, 300));
    return { sent: true };
  },

  saveUser(user: AuthUser): void {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  },

  signOut(): void {
    localStorage.removeItem(SESSION_KEY);
  },

  toCustomer(user: AuthUser): Customer {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      surname: user.surname,
      phone: user.phone,
      isGuest: false,
    };
  },
};
