import { create } from "zustand";
import { animeSlice, type AnimeState } from "./slices/animeSlice";
import { playerSlice, type PlayerSlice } from "./slices/playerSlice";

// Combined store type
type StoreState = AnimeState & PlayerSlice;

// Type the set and get functions properly
type SetState = (partial: StoreState | Partial<StoreState> | ((state: StoreState) => StoreState | Partial<StoreState>), replace?: boolean) => void;
type GetState = () => StoreState;

export const useStore = create<StoreState>((set, get) => ({
    ...animeSlice(set as SetState, get as GetState),
    ...playerSlice(set as SetState, get as GetState),
}));