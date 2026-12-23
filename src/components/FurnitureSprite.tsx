import React from 'react';
import rugMeadowImg from '../assests/world/cottage-modular/decor-rug-meadow.png';
import rugRunnerImg from '../assests/world/cottage-modular/decor-rug-floral-runner.png';
import fernImg from '../assests/world/cottage-modular/decor-plant-fern.png';
import moonflowerImg from '../assests/world/cottage-modular/decor-plant-flowering-pot.png';
import lanternCabinetImg from '../assests/world/cottage-modular/decor-lantern-cabinet.png';
import floorLampImg from '../assests/world/cottage-modular/decor-floor-lamp.png';
import bookshelfImg from '../assests/world/cottage-modular/furniture-woodland-bookcase.png';
import leafBannerImg from '../assests/world/cottage-modular/architecture-wall-leaf-banner.png';
import mossyCotImg from '../assests/world/cottage-furniture/bed-mossy-cot.png';
import starlightCanopyImg from '../assests/world/cottage-furniture/bed-starlight-canopy.png';
import acornTableImg from '../assests/world/cottage-furniture/table-acorn-desk.png';
import toadstoolStoolImg from '../assests/world/cottage-furniture/chair-toadstool-stool.png';
import readingArmchairImg from '../assests/world/cottage-furniture/chair-reading-armchair.png';
import owlWreathImg from '../assests/world/cottage-furniture/wall-owl-wreath.png';
import crystalTerrariumImg from '../assests/world/cottage-furniture/magic-crystal-terrarium.png';
import starGlobeImg from '../assests/world/cottage-furniture/magic-star-globe.png';

interface FurnitureArtworkProps {
  itemId: string;
}

const ILLUSTRATED_FURNITURE: Partial<Record<string, {
  image: string;
  x: number;
  y: number;
  width: number;
  height: number;
  previewViewBox?: string;
  useBakedShadow?: boolean;
}>> = {
  'shelf-woodland-tomes': { image: bookshelfImg, x: -20, y: -61, width: 40, height: 62 },
  'rug-meadow-weave': { image: rugMeadowImg, x: -32, y: -16, width: 64, height: 28 },
  'rug-sunburst-hearth': { image: rugRunnerImg, x: -31, y: -17, width: 62, height: 31 },
  'plant-fern-pot': { image: fernImg, x: -19, y: -47, width: 38, height: 48 },
  'plant-moonflower-pot': { image: moonflowerImg, x: -18, y: -44, width: 36, height: 45 },
  'lamp-amber-lantern': { image: lanternCabinetImg, x: -17, y: -57, width: 34, height: 58 },
  'lamp-firefly-lamp': { image: floorLampImg, x: -17, y: -57, width: 34, height: 58 },
  'wall-leaf-tapestry': { image: leafBannerImg, x: -17, y: -52, width: 34, height: 52 },
  // New transparent painterly assets. Floor items use a bottom-center contact
  // point; the wreath is centered on its wall attachment point.
  'bed-mossy-cot': {
    image: mossyCotImg,
    x: -51,
    y: -76.5,
    width: 102,
    height: 76.5,
    previewViewBox: '-35 -82 70 88',
    useBakedShadow: true,
  },
  'bed-starlight-canopy': {
    image: starlightCanopyImg,
    x: -52.5,
    y: -84,
    width: 105,
    height: 84,
    previewViewBox: '-36 -90 72 96',
    useBakedShadow: true,
  },
  'table-acorn-desk': {
    image: acornTableImg,
    x: -36,
    y: -63,
    width: 72,
    height: 63,
    previewViewBox: '-30 -69 60 76',
    useBakedShadow: true,
  },
  'chair-toadstool-stool': {
    image: toadstoolStoolImg,
    x: -19.7,
    y: -46,
    width: 39.4,
    height: 46,
    previewViewBox: '-24 -48 48 52',
    useBakedShadow: true,
  },
  'chair-reading-armchair': {
    image: readingArmchairImg,
    x: -25.4,
    y: -58,
    width: 50.8,
    height: 58,
    previewViewBox: '-30 -62 60 66',
    useBakedShadow: true,
  },
  'wall-owl-wreath': {
    image: owlWreathImg,
    x: -22,
    y: -22,
    width: 44,
    height: 44,
    previewViewBox: '-25 -26 50 52',
    useBakedShadow: true,
  },
  'magic-crystal-terrarium': {
    image: crystalTerrariumImg,
    x: -28,
    y: -64,
    width: 56,
    height: 64,
    previewViewBox: '-27 -69 54 75',
    useBakedShadow: true,
  },
  'magic-star-globe': {
    image: starGlobeImg,
    x: -28,
    y: -64,
    width: 56,
    height: 64,
    previewViewBox: '-27 -69 54 75',
    useBakedShadow: true,
  },
};

/**
 * Shared furniture artwork centered around (0, 0) floor contact point.
 * Shared by both IsometricRoomCanvas and Room Shop / Inventory previews.
 */
export const FurnitureArtworkGroup: React.FC<FurnitureArtworkProps> = ({ itemId }) => {
  const illustrated = ILLUSTRATED_FURNITURE[itemId];
  if (illustrated) {
    return (
      <g
        className="furniture-artwork furniture-artwork-illustrated"
        transform="scale(1.12)"
        style={illustrated.useBakedShadow ? undefined : { filter: 'drop-shadow(0px 2px 2px rgba(41, 30, 18, 0.3))' }}
      >
        <image
          href={illustrated.image}
          x={illustrated.x}
          y={illustrated.y}
          width={illustrated.width}
          height={illustrated.height}
          preserveAspectRatio="xMidYMax meet"
        />
      </g>
    );
  }

  const artwork = (() => {
  switch (itemId) {
    case 'bed-mossy-cot':
      return (
        <g>
          <ellipse cx="0" cy="4" rx="26" ry="12" fill="rgba(41, 30, 18, 0.16)" />
          {/* Oak frame */}
          <polygon points="-24,-4 0,-16 24,-4 0,8" fill="#8B5E3C" stroke="#4D2F1A" strokeWidth="1.4" />
          <polygon points="-24,-4 0,8 0,15 -24,3" fill="#6D472C" stroke="#4D2F1A" strokeWidth="1.3" />
          <polygon points="0,8 24,-4 24,3 0,15" fill="#5A3921" stroke="#4D2F1A" strokeWidth="1.3" />
          {/* Headboard */}
          <polygon points="-24,-4 -4,-14 -4,-26 -24,-16" fill="#7A4F30" stroke="#4D2F1A" strokeWidth="1.3" />
          {/* Cream pillow & sage quilt */}
          <polygon points="-18,-6 -4,-13 4,-9 -10,-2" fill="#FFF7E6" stroke="#C9B28C" strokeWidth="1" />
          <polygon points="-10,-2 4,-9 21,-1 7,6" fill="#84A57D" stroke="#38583E" strokeWidth="1.2" />
          <path d="M-10,-2 L7,6 L21,-1" fill="none" stroke="#A8C49B" strokeWidth="1.2" />
          <path d="M-5,-8 L-3,-9 M-1,-6 L1,-7 M3,-4 L5,-5" stroke="#6E9269" strokeWidth="0.8" strokeLinecap="round" />
          <circle cx="-22" cy="-4" r="2" fill="#D9A54A" />
          <circle cx="-22" cy="-4" r="0.8" fill="#FFF2C7" />
        </g>
      );

    case 'bed-starlight-canopy':
      return (
        <g>
          <ellipse cx="0" cy="4" rx="26" ry="12" fill="rgba(41, 30, 18, 0.18)" />
          <polygon points="-24,-4 0,-16 24,-4 0,8" fill="#7A4F30" stroke="#4D2F1A" strokeWidth="1.3" />
          <polygon points="-10,-2 4,-9 21,-1 7,6" fill="#E49B80" stroke="#7A4432" strokeWidth="1.2" />
          <polygon points="-18,-6 -4,-13 4,-9 -10,-2" fill="#FFF8EA" />
          {/* Canopy posts & draped roof */}
          <line x1="-22" y1="-5" x2="-22" y2="-34" stroke="#6D472C" strokeWidth="2" />
          <line x1="22" y1="-5" x2="22" y2="-34" stroke="#6D472C" strokeWidth="2" />
          <line x1="0" y1="-16" x2="0" y2="-42" stroke="#6D472C" strokeWidth="2" />
          <polygon points="-23,-34 0,-43 23,-34 0,-25" fill="#FBF0CF" stroke="#C38C2B" strokeWidth="1.3" />
          <circle cx="0" cy="-34" r="2.2" fill="#D9A54A" />
        </g>
      );

    case 'table-acorn-desk':
      return (
        <g>
          <ellipse cx="0" cy="5" rx="16" ry="7" fill="rgba(41, 30, 18, 0.16)" />
          <path d="M-12,-3 L-11,5 L-8,7 L-8,-4 M12,-3 L11,5 L8,7 L8,-4" fill="#6D472C" stroke="#4D2F1A" strokeWidth="1" />
          <polygon points="-17,-7 0,-16 17,-7 0,2" fill="#B8875D" stroke="#5A3921" strokeWidth="1.4" />
          <polygon points="-17,-7 0,2 0,6 -17,-3" fill="#7A4F30" stroke="#4D2F1A" strokeWidth="1" />
          <polygon points="0,2 17,-7 17,-3 0,6" fill="#5A3921" stroke="#4D2F1A" strokeWidth="1" />
          <path d="M-12,-7 L0,-13 L11,-7" fill="none" stroke="#D6AA7D" strokeWidth="1" />
          {/* Tiny teacup */}
          <ellipse cx="-3" cy="-8" rx="3.5" ry="2" fill="#FFF7E6" stroke="#8B5E3C" strokeWidth="1" />
        </g>
      );

    case 'table-herbalist-desk':
      return (
        <g>
          <ellipse cx="0" cy="5" rx="22" ry="10" fill="rgba(41, 30, 18, 0.16)" />
          <path d="M-16,-7 L-14,5 L-10,7 L-11,-5 M16,-7 L14,5 L10,7 L11,-5" fill="#6D472C" stroke="#4D2F1A" strokeWidth="1.1" />
          <path d="M-2,0 L-2,7 L2,8 L2,-2" fill="#5A3921" />
          <polygon points="-21,-8 0,-18 21,-8 0,2" fill="#9A6B46" stroke="#4D2F1A" strokeWidth="1.4" />
          <polygon points="-21,-8 0,2 0,6 -21,-4" fill="#6D472C" stroke="#4D2F1A" strokeWidth="1.2" />
          <polygon points="0,2 21,-8 21,-4 0,6" fill="#5A3921" stroke="#4D2F1A" strokeWidth="1.2" />
          <path d="M-16,-9 L0,-16 L16,-9" fill="none" stroke="#C99A6C" strokeWidth="1.1" />
          {/* Parchment scroll & herb jar */}
          <polygon points="-9,-9 1,-14 8,-10 -2,-5" fill="#FFF6DE" stroke="#B99C72" strokeWidth="0.9" />
          <rect x="6" y="-14" width="5" height="6" rx="1.5" fill="#84A57D" stroke="#38583E" strokeWidth="1" />
        </g>
      );

    case 'chair-toadstool-stool':
      return (
        <g>
          <ellipse cx="0" cy="4" rx="11" ry="5" fill="rgba(41, 30, 18, 0.16)" />
          <rect x="-3.5" y="-6" width="7" height="11" rx="2.5" fill="#F2E4CB" stroke="#6D472C" strokeWidth="1.3" />
          <ellipse cx="0" cy="-8" rx="12" ry="6.5" fill="#D97C63" stroke="#7A3E2E" strokeWidth="1.4" />
          <circle cx="-5" cy="-9" r="1.8" fill="#FFF7E6" />
          <circle cx="4" cy="-7" r="1.5" fill="#FFF7E6" />
          <circle cx="1" cy="-11" r="1.3" fill="#FFF7E6" />
        </g>
      );

    case 'chair-reading-armchair':
      return (
        <g>
          <ellipse cx="0" cy="5" rx="17" ry="8" fill="rgba(41, 30, 18, 0.17)" />
          <polygon points="-18,-5 0,-15 18,-5 0,5" fill="#55764F" stroke="#38583E" strokeWidth="1.5" />
          <polygon points="-18,-5 0,5 0,12 -18,2" fill="#456341" stroke="#38583E" strokeWidth="1.2" />
          <polygon points="0,5 18,-5 18,2 0,12" fill="#354F35" stroke="#38583E" strokeWidth="1.2" />
          <polygon points="-14,-7 0,-14 14,-7 0,0" fill="#9EBD91" stroke="#38583E" strokeWidth="1.2" />
          <path d="M-12,-8 L-12,-25 Q-12,-30 -7,-32 L9,-23 Q14,-20 14,-15 L14,-7" fill="#70956A" stroke="#38583E" strokeWidth="1.6" />
          <path d="M-8,-25 Q0,-28 9,-22" fill="none" stroke="#B7D0A8" strokeWidth="1.3" />
        </g>
      );

    case 'shelf-woodland-tomes':
      return (
        <g>
          <ellipse cx="0" cy="4" rx="20" ry="9" fill="rgba(41, 30, 18, 0.18)" />
          <polygon points="-18,-36 2,-45 18,-37 -2,-28" fill="#8B5E3C" stroke="#4D2F1A" strokeWidth="1.3" />
          <polygon points="-18,-36 -2,-28 -2,6 -18,-2" fill="#6D472C" stroke="#4D2F1A" strokeWidth="1.3" />
          <polygon points="-2,-28 18,-37 18,-3 -2,6" fill="#5A3921" stroke="#4D2F1A" strokeWidth="1.3" />
          {/* Books on shelf */}
          <line x1="-15" y1="-22" x2="-3" y2="-16" stroke="#D9A54A" strokeWidth="3.5" />
          <line x1="-15" y1="-12" x2="-3" y2="-6" stroke="#84A57D" strokeWidth="3.5" />
          <line x1="1" y1="-16" x2="14" y2="-22" stroke="#E49B80" strokeWidth="3.5" />
          <path d="M-18,-36 L-2,-28 L18,-37" fill="none" stroke="#C99A6C" strokeWidth="1" />
          <path d="M-18,-22 L-2,-14 L18,-23" stroke="#A77852" strokeWidth="1.2" />
          <rect x="-16" y="-34" width="3" height="9" rx="1" fill="#E8C78C" transform="rotate(-63 -16 -34)" />
        </g>
      );

    case 'rug-meadow-weave':
      return (
        <g>
          <polygon
            points="-26,0 0,-13 26,0 0,13"
            fill="#B9C9A5"
            stroke="#6E8962"
            strokeWidth="2"
          />
          <polygon points="-22,0 0,-11 22,0 0,11" fill="#F6F0DC" stroke="#D6C9A9" strokeWidth="1" />
          <polygon
            points="-15,0 0,-7.5 15,0 0,7.5"
            fill="none"
            stroke="#8AA17C"
            strokeWidth="1.4"
          />
          <path d="M-19,0 L0,9.5 L19,0 M-19,0 L0,-9.5 L19,0" fill="none" stroke="#C5A978" strokeWidth="0.8" />
          <path d="M-7,0 Q0,-6 7,0 Q0,6 -7,0Z" fill="#D9A54A" fillOpacity="0.48" />
          <path d="M-23,-1 L-27,0 M-18,-3 L-22,-5 M-18,3 L-22,5 M23,1 L27,0 M18,-3 L22,-5 M18,3 L22,5" stroke="#9AAE85" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      );

    case 'rug-sunburst-hearth':
      return (
        <g>
          <polygon
            points="-27,0 0,-14 27,0 0,14"
            fill="#E5B877"
            stroke="#A66E3C"
            strokeWidth="2"
          />
          <polygon points="-22,0 0,-11.5 22,0 0,11.5" fill="#F7E6C4" stroke="#D7B983" strokeWidth="1" />
          <polygon points="-14,0 0,-7.5 14,0 0,7.5" fill="#D98D70" fillOpacity="0.82" />
          <path d="M0,-10 L2,-3 L9,0 L2,3 L0,10 L-2,3 L-9,0 L-2,-3Z" fill="#F4D78D" />
          <path d="M-23,0 L-27,0 M23,0 L27,0" stroke="#A66E3C" strokeWidth="1.3" strokeLinecap="round" />
        </g>
      );

    case 'plant-fern-pot':
      return (
        <g>
          <ellipse cx="0" cy="4" rx="11" ry="5" fill="rgba(41, 30, 18, 0.16)" />
          <path d="M-9,-6 L9,-6 L6,5 L-6,5 Z" fill="#CB8060" stroke="#6D472C" strokeWidth="1.3" />
          <path d="M-9,-6 L0,-2 L0,4 L-6,5 Z" fill="#A96047" />
          <ellipse cx="0" cy="-6" rx="9" ry="3.6" fill="#A35D43" />
          <ellipse cx="0" cy="-7" rx="7" ry="2.4" fill="#443626" />
          <path d="M0,-6 C-6,-18 -14,-19 -15,-12 C-9,-11 -4,-9 0,-6 Z" fill="#759B70" stroke="#38583E" strokeWidth="1" />
          <path d="M0,-6 C6,-18 14,-19 15,-12 C9,-11 4,-9 0,-6 Z" fill="#84A57D" stroke="#38583E" strokeWidth="1" />
          <path d="M0,-7 C-3,-22 3,-24 0,-7 Z" fill="#5E835A" stroke="#38583E" strokeWidth="1" />
          <path d="M0,-7 C-8,-16 -9,-24 -4,-26 C0,-22 1,-14 0,-7Z" fill="#6F9364" stroke="#38583E" strokeWidth="0.9" />
          <path d="M0,-7 C8,-16 10,-22 6,-25 C1,-22 -1,-14 0,-7Z" fill="#8BAE78" stroke="#38583E" strokeWidth="0.9" />
        </g>
      );

    case 'plant-moonflower-pot':
      return (
        <g>
          <ellipse cx="0" cy="4" rx="11" ry="5" fill="rgba(41, 30, 18, 0.16)" />
          <path d="M-7,-6 L7,-6 L5,4 L-5,4 Z" fill="#E7D8BE" stroke="#8B5E3C" strokeWidth="1.3" />
          <path d="M0,-6 C-8,-18 -14,-12 -8,-6 Z" fill="#759B70" />
          <path d="M0,-6 C8,-18 14,-12 8,-6 Z" fill="#759B70" />
          <circle cx="-5" cy="-16" r="4" fill="#FFF7E2" stroke="#D9A54A" strokeWidth="1" />
          <circle cx="5" cy="-14" r="3.6" fill="#F9E4DB" stroke="#E49B80" strokeWidth="1" />
          <circle cx="0" cy="-21" r="3.5" fill="#FFF7E2" stroke="#D9A54A" strokeWidth="1" />
        </g>
      );

    case 'lamp-amber-lantern':
      return (
        <g>
          <ellipse cx="0" cy="4" rx="12" ry="5.5" fill="rgba(41, 30, 18, 0.15)" />
          <circle cx="0" cy="-16" r="16" fill="#FFE79E" fillOpacity="0.45" />
          <path d="M0,3 L0,-29" stroke="#6D472C" strokeWidth="3.5" />
          <ellipse cx="0" cy="4" rx="8" ry="3.5" fill="#6D472C" />
          <path d="M-7,-21 L-6,-30 L6,-30 L7,-21 L5,-11 L-5,-11Z" fill="#D9A54A" stroke="#6D472C" strokeWidth="1.3" />
          <rect x="-4.5" y="-21" width="9" height="8" rx="2" fill="#FFF1B2" stroke="#A7772C" strokeWidth="0.8" />
          <path d="M-7,-21 L-10,-24 L-10,-30 L10,-30 L10,-24 L7,-21" fill="#8B5E3C" stroke="#4D2F1A" strokeWidth="1.2" />
          <path d="M-5,-30 L-3,-34 L3,-34 L5,-30" fill="none" stroke="#D9A54A" strokeWidth="1.2" />
          <path d="M-7,-21 L-5,-11 M7,-21 L5,-11" stroke="#F2CC74" strokeWidth="1" />
        </g>
      );

    case 'lamp-firefly-lamp':
      return (
        <g>
          <ellipse cx="0" cy="4" rx="11" ry="5" fill="rgba(41, 30, 18, 0.15)" />
          <circle cx="6" cy="-24" r="15" fill="#FFE79E" fillOpacity="0.48" />
          <path d="M-4,4 L-4,-25 Q-4,-34 7,-32" fill="none" stroke="#6D472C" strokeWidth="3.5" strokeLinecap="round" />
          <ellipse cx="-4" cy="4" rx="8" ry="3.6" fill="#6D472C" />
          <path d="M0,-32 Q4,-39 10,-35 L13,-27 Q8,-21 2,-25Z" fill="#D9A54A" stroke="#805523" strokeWidth="1.3" />
          <circle cx="7" cy="-31" r="4.5" fill="#FFF6C4" stroke="#F2CC74" strokeWidth="1.1" />
          <path d="M5,-34 L9,-28" stroke="#FFFDF2" strokeWidth="1.2" />
        </g>
      );

    case 'wall-leaf-tapestry':
      return (
        <g>
          <path d="M-13,-19 L13,-19 L13,-16 L-13,-16Z" fill="#8B5E3C" />
          <line x1="-12" y1="-20" x2="12" y2="-20" stroke="#D9A54A" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M-10,-17 L10,-17 L10,6 L0,12 L-10,6 Z" fill="#C9B28C" opacity="0.55" transform="translate(1 1)" />
          <path d="M-10,-17 L10,-17 L10,6 L0,12 L-10,6 Z" fill="#F5EEDC" stroke="#A88B60" strokeWidth="1.3" />
          <path d="M-7,-14 L7,-14 L7,5 L0,9 L-7,5Z" fill="#E5E8D5" />
          <path d="M0,-12 C-5,-6 -5,1 0,5 C5,1 5,-6 0,-12 Z" fill="#759B70" />
          <path d="M0,3 C-7,0 -9,-3 -7,-5 C-3,-5 -1,-1 0,3Z M0,0 C6,-3 8,-6 6,-8 C3,-7 1,-3 0,0Z" fill="#9EB88A" />
          <path d="M0,-11 L0,5" stroke="#D9A54A" strokeWidth="0.8" />
        </g>
      );

    case 'wall-owl-wreath':
      return (
        <g>
          <circle cx="0" cy="-4" r="12" fill="none" stroke="#6E9269" strokeWidth="4.5" />
          <circle cx="0" cy="-4" r="12" fill="none" stroke="#84A57D" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="-7" cy="-12" r="2.6" fill="#E49B80" />
          <circle cx="8" cy="-10" r="2.4" fill="#F2CC74" />
          <circle cx="0" cy="8" r="2.6" fill="#FFF7E2" />
        </g>
      );

    case 'magic-crystal-terrarium':
      return (
        <g>
          <ellipse cx="0" cy="4" rx="13" ry="6" fill="rgba(41, 30, 18, 0.16)" />
          <circle cx="0" cy="-11" r="15" fill="#F6D57D" fillOpacity="0.32" />
          <ellipse cx="0" cy="2" rx="10" ry="4.5" fill="#6D472C" />
          <path d="M-9,2 C-9,-18 9,-18 9,2 Z" fill="#E6F2EB" fillOpacity="0.72" stroke="#84A57D" strokeWidth="1.4" />
          <polygon points="-2,-1 0,-11 3,-1" fill="#F2CC74" stroke="#C38C2B" strokeWidth="0.9" />
          <polygon points="-5,1 -3,-6 -1,1" fill="#84A57D" />
        </g>
      );

    case 'magic-star-globe':
      return (
        <g>
          <ellipse cx="0" cy="4" rx="12" ry="5.5" fill="rgba(41, 30, 18, 0.16)" />
          <circle cx="0" cy="-15" r="15" fill="#FFE79E" fillOpacity="0.38" />
          <path d="M-5,4 L0,-5 L5,4 Z" fill="#8B5E3C" stroke="#4D2F1A" strokeWidth="1.2" />
          <circle cx="0" cy="-15" r="9.5" fill="#38583E" stroke="#D9A54A" strokeWidth="1.8" />
          <circle cx="-3" cy="-17" r="1.4" fill="#FFF7D6" />
          <circle cx="3" cy="-13" r="1.2" fill="#F2CC74" />
          <ellipse cx="0" cy="-15" rx="13" ry="4" fill="none" stroke="#D9A54A" strokeWidth="1.2" transform="rotate(-18 0 -15)" />
        </g>
      );

    default:
      return <circle cx="0" cy="-8" r="10" fill="#D9A54A" />;
  }
  })();

  return (
    <g
      className="furniture-artwork"
      transform="scale(1.12)"
      style={{ filter: 'drop-shadow(0px 2px 2px rgba(41, 30, 18, 0.3))' }}
    >
      {artwork}
    </g>
  );
};

export const FurniturePreviewIcon: React.FC<{ itemId: string; size?: number }> = ({
  itemId,
  size = 68,
}) => {
  const previewViewBox = ILLUSTRATED_FURNITURE[itemId]?.previewViewBox ?? '-38 -64 76 80';
  return (
    <svg width={size} height={size} viewBox={previewViewBox} aria-hidden="true">
      <FurnitureArtworkGroup itemId={itemId} />
    </svg>
  );
};
