import {
  Bike,
  Car,
  Droplets,
  Hammer,
  PaintBucket,
  Sparkles,
  Snowflake,
  Zap,
} from 'lucide-react';

export const SERVICE_CATEGORIES = [
  {
    code: 'TWO_WHEELER_MECHANIC',
    label: 'Two Wheeler Mechanic',
    shortLabel: 'Bikes & Scooters',
    description: 'Engine tuning, brakes, clutch, puncture, and doorstep bike or scooter service.',
    vehicleRelated: true,
    legacyVehicleCategory: 'TWO_WHEELER',
    icon: Bike,
  },
  {
    code: 'FOUR_WHEELER_MECHANIC',
    label: 'Four Wheeler Mechanic',
    shortLabel: 'Cars & SUVs',
    description: 'Diagnostics, AC, brakes, suspension, battery, and general car/SUV servicing.',
    vehicleRelated: true,
    legacyVehicleCategory: 'FOUR_WHEELER',
    icon: Car,
  },
  {
    code: 'PLUMBING',
    label: 'Plumbing',
    shortLabel: 'Pipes & Taps',
    description: 'Leak repairs, taps, bathroom fittings, water tanks, motors, and drainage fixes.',
    vehicleRelated: false,
    legacyVehicleCategory: null,
    icon: Droplets,
  },
  {
    code: 'ELECTRICAL',
    label: 'Electrical',
    shortLabel: 'Wiring & Fans',
    description: 'Switches, MCB, ceiling fans, lights, inverters, wiring faults, and safety checks.',
    vehicleRelated: false,
    legacyVehicleCategory: null,
    icon: Zap,
  },
  {
    code: 'CARPENTRY',
    label: 'Carpentry',
    shortLabel: 'Doors & Woodwork',
    description: 'Door locks, hinges, cupboards, windows, furniture repairs, and custom fittings.',
    vehicleRelated: false,
    legacyVehicleCategory: null,
    icon: Hammer,
  },
  {
    code: 'AC_APPLIANCE_REPAIR',
    label: 'AC & Appliance Repair',
    shortLabel: 'AC, Fridge & Geyser',
    description: 'AC service/gas refill, fridge, washing machine, microwave, and geyser repairs.',
    vehicleRelated: false,
    legacyVehicleCategory: null,
    icon: Snowflake,
  },
  {
    code: 'HOME_CLEANING',
    label: 'Home Cleaning',
    shortLabel: 'Deep Cleaning',
    description: 'Full-home deep cleaning, kitchen degreasing, bathroom sanitization, and sofa cleaning.',
    vehicleRelated: false,
    legacyVehicleCategory: null,
    icon: Sparkles,
  },
  {
    code: 'PAINTING',
    label: 'Painting',
    shortLabel: 'Interior & Exterior',
    description: 'Wall painting, putty, primer, damp-wall touch-ups, and room repaints.',
    vehicleRelated: false,
    legacyVehicleCategory: null,
    icon: PaintBucket,
  },
];

export function getServiceCategoryMeta(code) {
  return SERVICE_CATEGORIES.find((c) => c.code === code) || null;
}

export function formatServiceType(code) {
  if (!code) return '—';
  const found = getServiceCategoryMeta(code);
  if (found) return found.label;
  if (code === 'TWO_WHEELER') return 'Two Wheeler Mechanic';
  if (code === 'FOUR_WHEELER') return 'Four Wheeler Mechanic';
  return code;
}

export function isVehicleServiceType(code) {
  if (!code) return true;
  if (code === 'TWO_WHEELER' || code === 'FOUR_WHEELER') return true;
  const meta = getServiceCategoryMeta(code);
  return Boolean(meta?.vehicleRelated);
}
