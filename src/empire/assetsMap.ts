import heroImg from '../assets/images/be_login_hero_1798283065801.jpg';
import skylineImg from '../assets/images/empire_command_skyline_1798295410255.jpg';
import phoneWallpaperImg from '../assets/images/downfall_phone_wallpaper_1798295411757.jpg';
import propTowerImg from '../assets/images/prop_luxury_penthouse_1798283065097.jpg';
import propSkylineImg from '../assets/images/login_city_island_1795980594480.jpg';
import economySedanImg from '../assets/images/veh_economy_sedan_1798283065948.jpg';
import luxurySupercarImg from '../assets/images/veh_luxury_supercar_1798283066097.jpg';
import streetBikeImg from '../assets/images/veh_street_bike_1798283066631.jpg';
import privateJetImg from '../assets/images/veh_private_jet_1798283065888.jpg';
import type { PropertyCatalogItem, VehicleCatalogItem } from './config';

export const HERO_IMAGE = heroImg;
export const EMPIRE_SKYLINE_IMAGE = skylineImg;
export const PHONE_WALLPAPER_IMAGE = phoneWallpaperImg;

const VEHICLE_ASSET_MAP: Record<VehicleCatalogItem['imageKey'], string> = {
  economySedan: economySedanImg,
  luxurySupercar: luxurySupercarImg,
  streetBike: streetBikeImg,
  privateJet: privateJetImg,
};

const PROPERTY_ASSET_MAP: Record<PropertyCatalogItem['imageKey'], string> = {
  propTower: propTowerImg,
  propSkyline: propSkylineImg,
};

export function getVehicleImage(key: VehicleCatalogItem['imageKey']): string {
  return VEHICLE_ASSET_MAP[key] || economySedanImg;
}

export function getPropertyImage(key: PropertyCatalogItem['imageKey']): string {
  return PROPERTY_ASSET_MAP[key] || propTowerImg;
}
