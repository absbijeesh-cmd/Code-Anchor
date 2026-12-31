import { configureStore } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";
import authReducer from "@/store/slices/authSlice";
import ropesReducer from "@/store/slices/ropesSlice";
import activitiesReducer from "@/store/slices/activitiesSlice";
import usersReducer from "@/store/slices/usersSlice";
import cartReducer from "@/store/slices/cartSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    ropes: ropesReducer,
    activities: activitiesReducer,
    users: usersReducer,
    cart: cartReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector = <T,>(selector: (state: RootState) => T) =>
useSelector(selector);
