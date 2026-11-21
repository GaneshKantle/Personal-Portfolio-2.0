import React from "react";
import StudioPage from "./StudioPage";
import Hero from "./Hero";
import Activity from "./Activity";
import Shipped from "./Shipped";
import Exhibits from "./Exhibits";
import Opening from "./Opening";
import Stack from "./Stack";
import YourMove from "./YourMove";
import Portrait from "./Portrait";
import { useScrollRouting } from "../hooks/useScrollRouting";

export default function Studio() {
  useScrollRouting();
  return (
    <StudioPage>
      <Hero />
      <Activity />
      <Shipped />
      <Exhibits />
      <Opening />
      <Stack />
      <YourMove />
      <Portrait />
    </StudioPage>
  );
}
