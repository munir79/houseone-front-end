import { engineerPublicApi } from "@/lib/publicEngineer";
import { mistriPublicApi } from "@/lib/publicMistri";
import { vehiclePublicApi } from "@/lib/publicVehicle";

// server পাতা থেকে function পাঠানো যায় না — তাই নাম দিয়ে বাছা
export const PROVIDER_PUBLIC_APIS = { mistri: mistriPublicApi, vehicle: vehiclePublicApi, engineer: engineerPublicApi };
