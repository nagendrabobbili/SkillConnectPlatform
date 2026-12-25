import { createContext, useCallback, useContext, useState } from 'react';

const BookingDraftContext = createContext(null);

const initialDraft = {
  category: '',
  vehicleId: '',
  serviceMode: 'HOME_SERVICE',
  problemDescription: '',
  scheduledDate: '',
  scheduledTime: '10:00',
  serviceAddress: '',
  serviceLatitude: null,
  serviceLongitude: null,
};

export function BookingDraftProvider({ children }) {
  const [draft, setDraft] = useState(initialDraft);

  const updateDraft = useCallback((patch) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetDraft = useCallback(() => {
    setDraft(initialDraft);
  }, []);

  return (
    <BookingDraftContext.Provider value={{ draft, updateDraft, resetDraft }}>
      {children}
    </BookingDraftContext.Provider>
  );
}

export function useBookingDraft() {
  return useContext(BookingDraftContext);
}
