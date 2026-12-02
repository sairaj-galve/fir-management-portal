import { CITY_FIRS, DEMO_OFFICER, HOME_DISTRICT, type CityFir } from "@/lib/fir-data";
import { useFirStore } from "@/lib/fir-store";

// City database = other stations' records + this station's registered FIRs (never drafts).
export function useCityFirs(): CityFir[] {
  const { firs } = useFirStore();
  const own: CityFir[] = firs.filter((f) => f.status !== "Draft").map((f) => ({
    firNumber: f.firNumber, complainant: f.complainant, offenceType: f.offenceType, registeredOn: f.registeredOn,
    district: HOME_DISTRICT, station: DEMO_OFFICER.station, status: f.status === "Draft" ? "Pending" : f.status,
    sections: f.sections, location: f.location, description: f.description, officer: f.officer,
  }));
  return [...own, ...CITY_FIRS].sort((a, b) => b.registeredOn.localeCompare(a.registeredOn));
}
