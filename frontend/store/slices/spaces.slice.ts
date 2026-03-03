import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface SelectedSpaceId {
  selectedSpace: string | null;
}

const initialState: SelectedSpaceId = {
  selectedSpace: null,
};

const spacesSlice = createSlice({
  name: "spaces",
  initialState,
  reducers: {
    // Action to set the selected space
    setSelectedSpace(state, action: PayloadAction<string>) {
      state.selectedSpace = action.payload;
    },
    // Action to reset the selected space (if needed)
    resetSelectedSpace(state) {
      state.selectedSpace = null;
    },
  },
});

export const { setSelectedSpace, resetSelectedSpace } = spacesSlice.actions;

export default spacesSlice.reducer;
