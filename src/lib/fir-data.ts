// Fictional sample data for a frontend demo. No real persons, stations or cases.
export type FirStatus = "Pending" | "Under Investigation" | "Completed" | "Draft";

export interface Fir {
  id: string;
  firNumber: string;
  complainant: string;
  phone: string;
  address: string;
  offenceType: string;
  sections: string;
  incidentDate: string;
  location: string;
  description: string;
  accused: string;
  status: FirStatus;
  registeredOn: string;
  officer: string;
  extra?: FirExtra;
}

export interface Witness { name: string; phone: string }

// Wizard-only fields; older sample records do not have them.
export interface FirExtra {
  firType: "Normal FIR" | "Zero FIR" | "";
  jurisdiction: string;
  gender: string;
  age: string;
  idType: string;
  idNumber: string;
  incidentTime: string;
  accusedDescription: string;
  witnesses: Witness[];
  evidenceFiles: { name: string; size: number }[];
  evidenceNotes: string;
  statement: string;
  aiSummary: string;
}

export const OFFENCE_TYPES = [
  "Theft",
  "Vehicle Theft",
  "Cyber Fraud",
  "Assault",
  "Chain Snatching",
  "Missing Person",
  "Cheating",
  "House Breaking",
  "Criminal Intimidation",
  "Other",
];

export const DEMO_OFFICER = {
  name: "Insp. Arjun Deshmukh",
  badge: "MH-PS-4521",
  station: "Shivaji Nagar Police Station (Demo)",
  district: "Pune City (Fictional)",
  rank: "Inspector",
};

const o = DEMO_OFFICER.name;

export const SAMPLE_FIRS: Fir[] = [
  { id: "1", firNumber: "FIR/0142/2026", complainant: "Rohan Kulkarni", phone: "98XXXXX201", address: "Flat 12, Sunrise Apts, Model Colony", offenceType: "Vehicle Theft", sections: "BNS 303(2)", incidentDate: "2026-11-27", location: "Near FC Road parking", description: "Complainant's two-wheeler (black Activa) was stolen from parking area between 8 PM and 10 PM.", accused: "Unknown", status: "Pending", registeredOn: "2026-11-28", officer: o },
  { id: "2", firNumber: "FIR/0141/2026", complainant: "Meera Iyer", phone: "97XXXXX334", address: "House 45, Lane 3, Aundh", offenceType: "Cyber Fraud", sections: "BNS 318(4), IT Act 66D", incidentDate: "2026-11-25", location: "Online / UPI", description: "Complainant received a fake KYC update call and lost ₹48,500 via UPI transfer.", accused: "Unknown caller", status: "Under Investigation", registeredOn: "2026-11-26", officer: o },
  { id: "3", firNumber: "FIR/0140/2026", complainant: "Sandeep Patil", phone: "99XXXXX876", address: "Shop 7, Market Yard", offenceType: "House Breaking", sections: "BNS 331(4), 305", incidentDate: "2026-11-22", location: "Market Yard", description: "Shop shutter broken overnight; cash and electronics worth ₹1.2 lakh missing.", accused: "Unknown", status: "Completed", registeredOn: "2026-11-23", officer: o },
  { id: "4", firNumber: "FIR/0139/2026", complainant: "Fatima Shaikh", phone: "96XXXXX112", address: "Kondhwa Road", offenceType: "Chain Snatching", sections: "BNS 304", incidentDate: "2026-11-20", location: "Kondhwa main road bus stop", description: "Two persons on a bike snatched gold chain from complainant while waiting for bus.", accused: "Two unidentified males", status: "Under Investigation", registeredOn: "2026-11-20", officer: o },
  { id: "5", firNumber: "FIR/0138/2026", complainant: "Anil Joshi", phone: "98XXXXX559", address: "Deccan Gymkhana", offenceType: "Assault", sections: "BNS 115(2), 352", incidentDate: "2026-11-18", location: "Deccan bus depot", description: "Altercation over parking resulted in complainant being assaulted.", accused: "Vikas R. (fictional)", status: "Completed", registeredOn: "2026-11-18", officer: o },
  { id: "6", firNumber: "FIR/0137/2026", complainant: "Priya Nair", phone: "90XXXXX441", address: "Baner Road", offenceType: "Theft", sections: "BNS 303(2)", incidentDate: "2026-11-15", location: "Baner metro station", description: "Mobile phone stolen from complainant's bag in a crowded area.", accused: "Unknown", status: "Pending", registeredOn: "2026-11-16", officer: o },
  { id: "7", firNumber: "FIR/0136/2026", complainant: "Kiran Gawade", phone: "93XXXXX908", address: "Hadapsar", offenceType: "Missing Person", sections: "Missing report", incidentDate: "2026-11-12", location: "Hadapsar", description: "Complainant's 68-year-old father left home in the morning and did not return.", accused: "N/A", status: "Completed", registeredOn: "2026-11-12", officer: o },
  { id: "8", firNumber: "FIR/0135/2026", complainant: "Neha Bhosale", phone: "88XXXXX230", address: "Kothrud", offenceType: "Cheating", sections: "BNS 318(4)", incidentDate: "2026-11-08", location: "Kothrud", description: "Advance paid for a flat rental to a person who later became unreachable.", accused: "Rahul M. (fictional)", status: "Pending", registeredOn: "2026-11-09", officer: o },
];

export const SAMPLE_DRAFTS: Fir[] = [
  { id: "d1", firNumber: "DRAFT-001", complainant: "Suresh Pawar", phone: "97XXXXX765", address: "Pimple Saudagar", offenceType: "Criminal Intimidation", sections: "", incidentDate: "2026-11-29", location: "Pimple Saudagar", description: "Complainant reports threatening phone calls from neighbour over a property dispute.", accused: "", status: "Draft", registeredOn: "2026-11-29", officer: o },
  { id: "d2", firNumber: "DRAFT-002", complainant: "Ayesha Khan", phone: "", address: "Camp area", offenceType: "Theft", sections: "", incidentDate: "2026-11-30", location: "MG Road", description: "Wallet missing after shopping. Details to be confirmed.", accused: "", status: "Draft", registeredOn: "2026-11-30", officer: o },
];

// Earlier months (for dashboard totals) on top of the listed FIRs.
export const HISTORICAL = { total: 1128, pending: 96, completed: 984 };

export const MONTHLY = [
  { month: "Jun", registered: 88, completed: 79 },
  { month: "Jul", registered: 102, completed: 90 },
  { month: "Aug", registered: 95, completed: 88 },
  { month: "Sep", registered: 110, completed: 97 },
  { month: "Oct", registered: 121, completed: 104 },
  { month: "Nov", registered: 97, completed: 71 },
];
