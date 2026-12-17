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
  complaintRef: string;
  originalStatement?: string;
  translatedStatement?: string;
  statementLanguage?: string;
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

// ---------- Complaints (all complaints received at the station) ----------
export type ComplaintStatus = "Received" | "Under Assessment" | "FIR Initiated" | "FIR Registered" | "Non-Cognizable" | "Referred" | "Closed";

export interface Complaint {
  ref: string;
  receivedOn: string;
  mode: "Voice" | "Written";
  language: string;
  complainant: string;
  phone: string;
  address: string;
  incidentType: string;
  incidentDate: string;
  location: string;
  original: string;
  translated: string;
  summary: string;
  station: string;
  status: ComplaintStatus;
  outcome: string;
  outcomeNotes: string;
  cognizable: "Yes" | "No" | "";
  informantVerified: boolean;
  informantSignature: string;
  assessedBy: string;
  firNumber: string;
}

export const LANGUAGES = ["English", "Marathi", "Hindi", "Urdu", "Gujarati", "Kannada", "Telugu", "Tamil"];

export const OUTCOMES = [
  { value: "FIR", label: "Proceed to FIR Registration", status: "FIR Initiated" as ComplaintStatus, cognizable: "Yes" as const },
  { value: "NC", label: "Record as Non-Cognizable Complaint", status: "Non-Cognizable" as ComplaintStatus, cognizable: "No" as const },
  { value: "REFER", label: "Refer to another station / authority", status: "Referred" as ComplaintStatus, cognizable: "" as const },
  { value: "CLOSE", label: "Close – advice given / civil matter", status: "Closed" as ComplaintStatus, cognizable: "No" as const },
];

const st = DEMO_OFFICER.station;
const c = (x: Partial<Complaint> & Pick<Complaint, "ref" | "complainant" | "incidentType" | "receivedOn" | "status" | "outcome">): Complaint => ({
  mode: "Written", language: "English", phone: "9XXXXXXX00", address: "Pune (fictional)", incidentDate: x.receivedOn, location: "Pune",
  original: "", translated: "", summary: "", station: st, outcomeNotes: "", cognizable: "", informantVerified: true,
  informantSignature: x.complainant, assessedBy: o, firNumber: "", ...x,
});

export const SAMPLE_COMPLAINTS: Complaint[] = [
  c({ ref: "CMP/2026/0310", complainant: "Rohan Kulkarni", incidentType: "Vehicle Theft", receivedOn: "2026-11-28", mode: "Voice", language: "Marathi", status: "FIR Registered", outcome: "Proceed to FIR Registration", cognizable: "Yes", firNumber: "FIR/0142/2026", original: "माझी काळी ॲक्टिवा पार्किंगमधून चोरीला गेली.", translated: "My black Activa was stolen from the parking area.", summary: "Two-wheeler stolen from FC Road parking between 8 and 10 PM." }),
  c({ ref: "CMP/2026/0309", complainant: "Meera Iyer", incidentType: "Cyber Fraud", receivedOn: "2026-11-26", status: "FIR Registered", outcome: "Proceed to FIR Registration", cognizable: "Yes", firNumber: "FIR/0141/2026", original: "I received a fake KYC call and lost ₹48,500 through UPI.", summary: "Online fraud via fake KYC call; ₹48,500 lost." }),
  c({ ref: "CMP/2026/0308", complainant: "Sunil Bhagat", incidentType: "Neighbour Dispute", receivedOn: "2026-11-25", mode: "Voice", language: "Hindi", status: "Non-Cognizable", outcome: "Record as Non-Cognizable Complaint", cognizable: "No", original: "पड़ोसी रोज़ गाली-गलौज करता है।", translated: "The neighbour verbally abuses me every day.", summary: "Verbal abuse by neighbour; no injury reported.", outcomeNotes: "NC registered; parties advised." }),
  c({ ref: "CMP/2026/0307", complainant: "Sandeep Patil", incidentType: "House Breaking", receivedOn: "2026-11-23", status: "FIR Registered", outcome: "Proceed to FIR Registration", cognizable: "Yes", firNumber: "FIR/0140/2026", original: "Shop shutter broken overnight, cash and electronics missing.", summary: "Shop break-in; property worth ₹1.2 lakh missing." }),
  c({ ref: "CMP/2026/0306", complainant: "Lata Gaikwad", incidentType: "Lost Document", receivedOn: "2026-11-22", status: "Non-Cognizable", outcome: "Record as Non-Cognizable Complaint", cognizable: "No", original: "I lost my driving licence while travelling by bus.", summary: "Lost driving licence; lost-property report issued." }),
  c({ ref: "CMP/2026/0305", complainant: "Fatima Shaikh", incidentType: "Chain Snatching", receivedOn: "2026-11-20", mode: "Voice", language: "Urdu", status: "FIR Registered", outcome: "Proceed to FIR Registration", cognizable: "Yes", firNumber: "FIR/0139/2026", original: "(Urdu audio transcript — demo)", translated: "Two men on a bike snatched my gold chain at the bus stop.", summary: "Chain snatching by two persons on motorcycle." }),
  c({ ref: "CMP/2026/0304", complainant: "Prakash More", incidentType: "Incident in other jurisdiction", receivedOn: "2026-11-19", status: "Referred", outcome: "Refer to another station / authority", original: "My phone was stolen at Lonavala station.", summary: "Theft at Lonavala; referred to Railway Police.", outcomeNotes: "Referred to GRP Lonavala (fictional)." }),
  c({ ref: "CMP/2026/0303", complainant: "Anil Joshi", incidentType: "Assault", receivedOn: "2026-11-18", status: "FIR Registered", outcome: "Proceed to FIR Registration", cognizable: "Yes", firNumber: "FIR/0138/2026", original: "I was assaulted over a parking dispute at the bus depot.", summary: "Assault at Deccan bus depot." }),
  c({ ref: "CMP/2026/0302", complainant: "Rekha Jadhav", incidentType: "Rent Dispute", receivedOn: "2026-11-17", status: "Closed", outcome: "Close – advice given / civil matter", cognizable: "No", original: "Landlord is not returning my deposit.", summary: "Civil deposit dispute; advised to approach civil court." }),
  c({ ref: "CMP/2026/0301", complainant: "Imran Pathan", incidentType: "Theft", receivedOn: "2026-11-30", status: "Under Assessment", outcome: "", original: "My bicycle was taken from outside the tuition class.", summary: "Bicycle theft outside tuition class; awaiting assessment.", informantVerified: true }),
];

// ---------- Pune City FIR Database (other stations, fictional) ----------
export interface CityFir {
  firNumber: string;
  complainant: string;
  offenceType: string;
  registeredOn: string;
  district: string;
  station: string;
  status: Exclude<FirStatus, "Draft">;
  sections: string;
  location: string;
  description: string;
  officer: string;
}

export const HOME_DISTRICT = "Pune City – Zone 1";

const STATIONS: [string, string][] = [
  ["Kothrud Police Station", "Pune City – Zone 3"],
  ["Hadapsar Police Station", "Pune City – Zone 5"],
  ["Deccan Police Station", "Pune City – Zone 1"],
  ["Yerawada Police Station", "Pune City – Zone 4"],
  ["Swargate Police Station", "Pune City – Zone 2"],
  ["Kondhwa Police Station", "Pune City – Zone 5"],
  ["Viman Nagar Police Station", "Pune City – Zone 4"],
  ["Warje Police Station", "Pune City – Zone 3"],
];
const NAMES = ["Ajay Shinde", "Pooja Deshpande", "Rahul Mane", "Sneha Kale", "Vijay Thorat", "Nikita Rao", "Ganesh Pawar", "Zoya Mirza", "Omkar Salunkhe", "Divya Menon", "Harish Chavan", "Shruti Apte"];
const OFF: [string, string, string][] = [
  ["Vehicle Theft", "BNS 303(2)", "Motorcycle stolen from residential parking."],
  ["Cyber Fraud", "BNS 318(4), IT Act 66D", "Online shopping fraud; amount debited without delivery."],
  ["Chain Snatching", "BNS 304", "Gold chain snatched by bike-borne persons."],
  ["House Breaking", "BNS 331(4), 305", "Locked flat broken into during daytime."],
  ["Assault", "BNS 115(2)", "Complainant assaulted during road-rage incident."],
  ["Cheating", "BNS 318(4)", "Job offer fraud; registration fee taken."],
  ["Theft", "BNS 303(2)", "Mobile phone stolen in crowded market."],
];
const STATUS: CityFir["status"][] = ["Pending", "Under Investigation", "Completed"];

export const CITY_FIRS: CityFir[] = Array.from({ length: 24 }, (_, i) => {
  const [station, district] = STATIONS[i % STATIONS.length]!;
  const [offenceType, sections, description] = OFF[(i * 3) % OFF.length]!;
  const day = String(28 - (i % 27)).padStart(2, "0");
  const month = i < 14 ? "11" : "10";
  return {
    firNumber: `FIR/${String(600 + i * 7).padStart(4, "0")}/2026-${station.slice(0, 3).toUpperCase()}`,
    complainant: NAMES[i % NAMES.length]!,
    offenceType, sections, description,
    registeredOn: `2026-${month}-${day}`,
    district, station,
    status: STATUS[(i * 2) % 3]!,
    location: station.replace(" Police Station", ""),
    officer: `PSI ${["S. Kamble", "R. Naik", "M. Gokhale", "A. Sayyed"][i % 4]}`,
  };
});
