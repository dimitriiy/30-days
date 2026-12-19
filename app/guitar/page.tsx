import type { Metadata } from "next";
import { GuitarCourse } from "./course";
import "./guitar.css";

export const metadata: Metadata = {
  title: "Гитарная мастерская — курс сочинения",
  description: "24 урока по 15 минут: мелодия, гармония, тяжёлые риффы и первая собственная композиция.",
};

export default function GuitarPage() {
  return <GuitarCourse />;
}
