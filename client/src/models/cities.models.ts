import {StateFederation} from "@/models/state-federations.models.ts";

export interface City {
  id: string;
  description: string;
  state_federation: StateFederation;
}