import { pgTable, text, serial, integer, boolean, real, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const cropsTable = pgTable("crops", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  scientificName: text("scientific_name"),
  type: text("type").notNull(), // agricola, florestal, pastagem, horticola
  category: text("category").notNull(),
  description: text("description").notNull(),
  fireResistance: text("fire_resistance").notNull(), // baixa, media, alta, muito_alta
  droughtTolerance: text("drought_tolerance").notNull(),
  floodTolerance: text("flood_tolerance").notNull().default("media"),
  minRainfall: integer("min_rainfall").notNull(),
  maxRainfall: integer("max_rainfall").notNull(),
  minTemp: real("min_temp").notNull(),
  maxTemp: real("max_temp").notNull(),
  maxSlope: integer("max_slope").notNull().default(30),
  minAltitude: integer("min_altitude").notNull().default(0),
  maxAltitude: integer("max_altitude").notNull().default(1500),
  soilTypes: jsonb("soil_types").notNull().$type<string[]>(),
  aspects: jsonb("aspects").notNull().$type<string[]>(),
  economicPotential: text("economic_potential").notNull().default("medio"),
  subsidyEligible: boolean("subsidy_eligible").notNull().default(false),
  legislationNotes: text("legislation_notes"),
  operations: jsonb("operations").$type<{ name: string; timing: string; notes?: string }[]>(),
  cycleInfo: text("cycle_info"),
  imageUrl: text("image_url"),
});

export const insertCropSchema = createInsertSchema(cropsTable).omit({ id: true });
export type InsertCrop = z.infer<typeof insertCropSchema>;
export type Crop = typeof cropsTable.$inferSelect;
