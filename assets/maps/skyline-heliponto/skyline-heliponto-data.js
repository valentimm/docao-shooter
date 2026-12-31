// Auto-generated from r2/planta.json (r2_v2_semantic_verified) — 0.070 m/px
export const CX = 1005.0;
export const CZ = 980.0;
export const SCALE = 0.070;
export const PLANTA_DATA = {
  "meta": {
    "map": "Skyline (BO6)",
    "version": "r2_v2_semantic_verified",
    "tacmap_size": [
      2048,
      2048
    ],
    "axes": "+X east, +Z south, +Y up",
    "scale_m_per_px": 0.07,
    "underground_plan_source": "No separate underground floorplan exists on callofduty.com or public guides; reconstructed from v6 trajectory + frames (estimated: true)",
    "web_sources_checked": [
      "https://www.callofduty.com/guides/blackops6/multiplayer-maps/call-of-duty-guides-black-ops-6-multiplayer-map-guide-skyline",
      "https://www.itechguides.com/black-ops-6-skyline-map-guide-routes-objectives-and-key-areas/"
    ],
    "elevator_game_solution": "Walkable invisible L/straight ramp inside elevator antechamber+shaft (x=765..875, z=835..877, y=-3.6->0.0m, 7.7m run, ~25 deg slope) so player climbs Underground<->Lounge on foot without modifying engine files"
  },
  "boundary_polygon": [
    [
      295,
      708
    ],
    [
      296.3,
      698.2
    ],
    [
      300.1,
      689
    ],
    [
      306.1,
      681.1
    ],
    [
      314,
      675.1
    ],
    [
      323.2,
      671.3
    ],
    [
      333,
      670
    ],
    [
      598,
      670
    ],
    [
      598,
      646
    ],
    [
      946,
      646
    ],
    [
      946,
      584
    ],
    [
      1184,
      584
    ],
    [
      1184,
      658
    ],
    [
      1455,
      658
    ],
    [
      1455,
      670
    ],
    [
      1906,
      670
    ],
    [
      1906,
      1292
    ],
    [
      1382,
      1292
    ],
    [
      1382,
      1341
    ],
    [
      1183,
      1341
    ],
    [
      1183,
      1375
    ],
    [
      950,
      1375
    ],
    [
      950,
      1340
    ],
    [
      435,
      1340
    ],
    [
      435,
      1138
    ],
    [
      295,
      1138
    ],
    [
      295,
      1108
    ],
    [
      295,
      1107.6
    ],
    [
      276.8,
      1119.8
    ],
    [
      256.6,
      1128.5
    ],
    [
      235.1,
      1133.1
    ],
    [
      213.2,
      1133.7
    ],
    [
      191.5,
      1130.2
    ],
    [
      170.9,
      1122.7
    ],
    [
      152,
      1111.5
    ],
    [
      135.5,
      1096.9
    ],
    [
      122.1,
      1079.5
    ],
    [
      112.2,
      1060
    ],
    [
      106.1,
      1038.9
    ],
    [
      104,
      1017
    ],
    [
      106.1,
      995.1
    ],
    [
      112.2,
      974
    ],
    [
      122.1,
      954.5
    ],
    [
      135.5,
      937.1
    ],
    [
      152,
      922.5
    ],
    [
      170.9,
      911.3
    ],
    [
      191.5,
      903.8
    ],
    [
      213.2,
      900.3
    ],
    [
      235.1,
      900.9
    ],
    [
      256.6,
      905.5
    ],
    [
      276.8,
      914.2
    ],
    [
      295,
      926.4
    ],
    [
      295,
      926
    ]
  ],
  "floors": [
    {
      "id": "g_helipad_disc",
      "floor": "ground",
      "y_m": 0,
      "shape": "circle",
      "cx": 221,
      "cz": 1017,
      "r": 117
    },
    {
      "id": "g_west_pad",
      "floor": "ground",
      "y_m": 0,
      "rect": [
        295,
        670,
        598,
        1138
      ]
    },
    {
      "id": "g_terraco_south",
      "floor": "ground",
      "y_m": 0,
      "rect": [
        435,
        1138,
        853,
        1340
      ]
    },
    {
      "id": "g_lounge",
      "floor": "ground",
      "y_m": 0,
      "rect": [
        598,
        653,
        944,
        1148
      ]
    },
    {
      "id": "g_pool_deck",
      "floor": "ground",
      "y_m": 0,
      "rect": [
        944,
        584,
        1184,
        1052
      ]
    },
    {
      "id": "g_pool_jacuzzi_deck",
      "floor": "ground",
      "y_m": 0.35,
      "rect": [
        1017,
        655,
        1113,
        725
      ],
      "h_source": "measured:v3/f_0010(2 steps ~0.35m)"
    },
    {
      "id": "g_pool_water",
      "floor": "ground",
      "y_m": -1.2,
      "rect": [
        1017,
        725,
        1113,
        975
      ],
      "note": "water basin, rim y=0.0m"
    },
    {
      "id": "g_kitchen",
      "floor": "ground",
      "y_m": 0,
      "rect": [
        853,
        1052,
        1380,
        1340
      ]
    },
    {
      "id": "g_kitchen_south_bay",
      "floor": "ground",
      "y_m": 0,
      "rect": [
        957,
        1340,
        1176,
        1370
      ]
    },
    {
      "id": "g_suite",
      "floor": "ground",
      "y_m": 0,
      "rect": [
        1184,
        658,
        1452,
        825
      ]
    },
    {
      "id": "g_bathroom",
      "floor": "ground",
      "y_m": 0,
      "rect": [
        1184,
        825,
        1485,
        1148
      ]
    },
    {
      "id": "g_east_garden",
      "floor": "ground",
      "y_m": 0,
      "rect": [
        1485,
        670,
        1906,
        1292
      ]
    },
    {
      "id": "g_east_south_walk",
      "floor": "ground",
      "y_m": 0,
      "rect": [
        1380,
        1148,
        1906,
        1292
      ]
    },
    {
      "id": "g_east_deck_ne",
      "floor": "ground",
      "y_m": 0.35,
      "rect": [
        1492,
        673,
        1568,
        798
      ],
      "h_source": "estimated:raised timber deck"
    },
    {
      "id": "f1w_west_landing",
      "floor": "floor1_west",
      "y_m": 3.9,
      "rect": [
        500,
        861,
        598,
        1020
      ],
      "evidence": "v1/f_0030.jpg",
      "note": "Solid podium beneath (v1/f_0044, f_0046); no tunnel under west landing"
    },
    {
      "id": "f1w_office",
      "floor": "floor1_west",
      "y_m": 3.9,
      "rect": [
        598,
        790,
        764,
        1020
      ],
      "evidence": "v2/f_0080.jpg"
    },
    {
      "id": "f1w_corridor_east",
      "floor": "floor1_west",
      "y_m": 3.9,
      "rect": [
        854,
        741,
        924,
        1020
      ],
      "evidence": "v2/f_0048.jpg",
      "note": "1st floor east corridor respecting dotted edges x=912 (north) and x=924 (south)"
    },
    {
      "id": "f1w_corridor_south",
      "floor": "floor1_west",
      "y_m": 3.9,
      "rect": [
        764,
        983,
        924,
        1020
      ],
      "evidence": "v2/f_0065.jpg"
    },
    {
      "id": "f1w_south_balcony_n",
      "floor": "floor1_west",
      "y_m": 3.9,
      "rect": [
        598,
        1020,
        764,
        1158
      ],
      "evidence": "v1/f_0100.jpg"
    },
    {
      "id": "f1w_south_balcony_s",
      "floor": "floor1_west",
      "y_m": 3.9,
      "rect": [
        666,
        1158,
        798,
        1238
      ],
      "evidence": "v1/f_0105.jpg"
    },
    {
      "id": "f1e_north_roof",
      "floor": "floor1_east",
      "y_m": 3.9,
      "rect": [
        1184,
        658,
        1485,
        825
      ],
      "skylight_hole": [
        1285,
        695,
        1385,
        765
      ],
      "evidence": "v5/f_0008.jpg"
    },
    {
      "id": "f1e_center_corridor",
      "floor": "floor1_east",
      "y_m": 3.9,
      "rect": [
        1274,
        825,
        1370,
        1030
      ],
      "evidence": "v5/f_0095.jpg"
    },
    {
      "id": "f1e_south_terrace",
      "floor": "floor1_east",
      "y_m": 3.9,
      "rect": [
        1274,
        1030,
        1485,
        1148
      ],
      "evidence": "v5/f_0085.jpg"
    },
    {
      "id": "ug_panic_room",
      "floor": "underground",
      "y_m": -3.6,
      "rect": [
        1110,
        670,
        1310,
        910
      ],
      "estimated": true,
      "evidence": "v6/f_0012.jpg,v6/f_0014.jpg,v6/f_0018.jpg"
    },
    {
      "id": "ug_duct_north",
      "floor": "underground",
      "y_m": -3.6,
      "rect": [
        950,
        632,
        1155,
        675
      ],
      "estimated": true,
      "evidence": "v6/f_0024.jpg"
    },
    {
      "id": "ug_duct_west",
      "floor": "underground",
      "y_m": -3.6,
      "rect": [
        945,
        675,
        990,
        755
      ],
      "estimated": true,
      "evidence": "v6/f_0032.jpg"
    },
    {
      "id": "ug_elevator_hall",
      "floor": "underground",
      "y_m": -3.6,
      "rect": [
        845,
        730,
        955,
        895
      ],
      "estimated": true,
      "evidence": "v6/f_0040.jpg,v6/f_0048.jpg"
    },
    {
      "id": "ug_elevator_shaft",
      "floor": "underground",
      "y_m": -3.6,
      "rect": [
        765,
        835,
        845,
        885
      ],
      "estimated": true,
      "evidence": "v6/f_0055.jpg"
    }
  ],
  "walls": [
    {
      "id": "w_heli_n_stair_north",
      "floor": "ground",
      "x1": 440,
      "z1": 861,
      "x2": 598,
      "z2": 861,
      "thick": 6,
      "h_m": 2.4,
      "h_source": "estimated:v1/f_0020",
      "openings": []
    },
    {
      "id": "w_heli_n_stair_south",
      "floor": "ground",
      "x1": 440,
      "z1": 905,
      "x2": 500,
      "z2": 905,
      "thick": 6,
      "h_m": 1.6,
      "h_source": "estimated:v1/f_0020",
      "openings": []
    },
    {
      "id": "w_west_landing_w",
      "floor": "ground",
      "x1": 500,
      "z1": 905,
      "x2": 500,
      "z2": 1020,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_west_y",
      "openings": []
    },
    {
      "id": "w_west_landing_s",
      "floor": "ground",
      "x1": 500,
      "z1": 1020,
      "x2": 598,
      "z2": 1020,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_west_y",
      "openings": [],
      "note": "Solid stone mosaic south face of west landing podium (v1/f_0044, f_0046)"
    },
    {
      "id": "w_terr_s_stair_e",
      "floor": "ground",
      "x1": 666,
      "z1": 1085,
      "x2": 666,
      "z2": 1158,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_west_y",
      "openings": []
    },
    {
      "id": "w_terr_s_stair_s",
      "floor": "ground",
      "x1": 576,
      "z1": 1158,
      "x2": 666,
      "z2": 1158,
      "thick": 6,
      "h_m": 1.8,
      "h_source": "estimated:v1/f_0065",
      "openings": []
    },
    {
      "id": "w_lounge_north",
      "floor": "ground",
      "x1": 598,
      "z1": 653,
      "x2": 944,
      "z2": 653,
      "thick": 6,
      "h_m": 7.5,
      "h_source": "estimated:double_height_v2/f_0005",
      "openings": [
        {
          "from": 610,
          "to": 935,
          "type": "closed_glass",
          "h_m": 6.8,
          "evidence": "v2/f_0005.jpg",
          "note": "panoramic north window"
        }
      ]
    },
    {
      "id": "w_lounge_west",
      "floor": "ground",
      "x1": 598,
      "z1": 653,
      "x2": 598,
      "z2": 1020,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_west_y(3.9m, leaves Office west door open above)",
      "openings": [
        {
          "from": 805,
          "to": 845,
          "type": "door",
          "h_m": 2.6,
          "evidence": "v1/f_0001.jpg",
          "note": "open doorway on white opaque west facade of Lounge"
        }
      ],
      "note": "White opaque facade with high clerestory window (v1/f_0001, v6/f_0060), NOT glass wall"
    },
    {
      "id": "w_lounge_south",
      "floor": "ground",
      "x1": 598,
      "z1": 1020,
      "x2": 764,
      "z2": 1020,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_west_y",
      "openings": [
        {
          "from": 602,
          "to": 650,
          "type": "closed_glass",
          "h_m": 3.3,
          "evidence": "v1/f_0086.jpg"
        },
        {
          "from": 650,
          "to": 715,
          "type": "door",
          "h_m": 3.3,
          "evidence": "v1/f_0088.jpg",
          "note": "open glass double doors Lounge <-> Terrace covered passage"
        },
        {
          "from": 715,
          "to": 760,
          "type": "closed_glass",
          "h_m": 3.3,
          "evidence": "v1/f_0088.jpg"
        }
      ]
    },
    {
      "id": "w_lounge_east",
      "floor": "ground",
      "x1": 944,
      "z1": 653,
      "x2": 944,
      "z2": 1146,
      "thick": 6,
      "h_m": 7.5,
      "h_source": "estimated:v2/f_0015",
      "openings": [
        {
          "from": 705,
          "to": 935,
          "type": "passage",
          "h_m": 3.5,
          "evidence": "v2/f_0015.jpg",
          "note": "open glass/sliding facade Lounge <-> Pool"
        },
        {
          "from": 950,
          "to": 1015,
          "type": "passage",
          "h_m": 3.5,
          "evidence": "v2/f_0015.jpg",
          "note": "open passage Lounge <-> Pool south"
        }
      ]
    },
    {
      "id": "w_lounge_stair_n",
      "floor": "ground",
      "x1": 768,
      "z1": 741,
      "x2": 854,
      "z2": 741,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_west_y",
      "openings": []
    },
    {
      "id": "w_elev_n",
      "floor": "ground",
      "x1": 765,
      "z1": 835,
      "x2": 809,
      "z2": 835,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_west_y",
      "openings": []
    },
    {
      "id": "w_elev_s",
      "floor": "ground",
      "x1": 765,
      "z1": 877,
      "x2": 809,
      "z2": 877,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_west_y",
      "openings": []
    },
    {
      "id": "w_elev_e",
      "floor": "ground",
      "x1": 809,
      "z1": 835,
      "x2": 809,
      "z2": 877,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_west_y",
      "openings": []
    },
    {
      "id": "w_core_west_mid",
      "floor": "ground",
      "x1": 764,
      "z1": 877,
      "x2": 764,
      "z2": 1148,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_west_y",
      "openings": []
    },
    {
      "id": "w_alcove_step",
      "floor": "ground",
      "x1": 764,
      "z1": 1084,
      "x2": 798,
      "z2": 1084,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_west_y",
      "openings": []
    },
    {
      "id": "w_core_south",
      "floor": "ground",
      "x1": 764,
      "z1": 1148,
      "x2": 944,
      "z2": 1148,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_west_y",
      "openings": []
    },
    {
      "id": "w_niche_w",
      "floor": "ground",
      "x1": 798,
      "z1": 1148,
      "x2": 798,
      "z2": 1238,
      "thick": 6,
      "h_m": 3.6,
      "h_source": "estimated:v1/f_0065",
      "openings": []
    },
    {
      "id": "w_niche_s",
      "floor": "ground",
      "x1": 798,
      "z1": 1238,
      "x2": 853,
      "z2": 1238,
      "thick": 6,
      "h_m": 3.6,
      "h_source": "estimated:v1/f_0065",
      "openings": []
    },
    {
      "id": "w_f1w_office_west",
      "floor": "floor1_west",
      "x1": 598,
      "z1": 790,
      "x2": 598,
      "z2": 1020,
      "thick": 6,
      "h_m": 3.5,
      "h_source": "estimated:v1/f_0030",
      "openings": [
        {
          "from": 895,
          "to": 948,
          "type": "door",
          "h_m": 2.4,
          "evidence": "v1/f_0030.jpg",
          "note": "double door West Landing <-> Office"
        }
      ]
    },
    {
      "id": "w_f1w_office_north",
      "floor": "floor1_west",
      "x1": 598,
      "z1": 790,
      "x2": 764,
      "z2": 790,
      "thick": 6,
      "h_m": 3.5,
      "h_source": "estimated:v2/f_0080",
      "openings": [
        {
          "from": 605,
          "to": 758,
          "type": "closed_glass",
          "h_m": 3.2,
          "evidence": "v2/f_0005.jpg",
          "note": "office mezzanine glass overlooking piano"
        }
      ]
    },
    {
      "id": "w_f1w_office_east",
      "floor": "floor1_west",
      "x1": 764,
      "z1": 790,
      "x2": 764,
      "z2": 1020,
      "thick": 6,
      "h_m": 3.5,
      "h_source": "estimated:v2/f_0095",
      "openings": [
        {
          "from": 975,
          "to": 1016,
          "type": "door",
          "h_m": 2.4,
          "evidence": "v2/f_0095.jpg",
          "note": "door Office <-> 1st floor corridor"
        }
      ]
    },
    {
      "id": "w_f1w_office_south",
      "floor": "floor1_west",
      "x1": 598,
      "z1": 1020,
      "x2": 764,
      "z2": 1020,
      "thick": 6,
      "h_m": 3.5,
      "h_source": "estimated:v2/f_0095",
      "openings": [
        {
          "from": 670,
          "to": 750,
          "type": "passage",
          "h_m": 2.8,
          "evidence": "v2/f_0095.jpg",
          "note": "wide glass sliding door Office <-> South Balcony"
        }
      ]
    },
    {
      "id": "w_f1w_corr_east",
      "floor": "floor1_west",
      "x1": 924,
      "z1": 741,
      "x2": 924,
      "z2": 1020,
      "thick": 6,
      "h_m": 3.5,
      "h_source": "estimated:v2/f_0048",
      "openings": [
        {
          "from": 750,
          "to": 1010,
          "type": "closed_glass",
          "h_m": 3.2,
          "evidence": "v2/f_0048.jpg",
          "note": "1st floor glass corridor overlooking Pool"
        }
      ],
      "note": "Respects dotted corridor east line x=912/924 (v2/f_0048)"
    },
    {
      "id": "w_kitchen_west",
      "floor": "ground",
      "x1": 853,
      "z1": 1148,
      "x2": 853,
      "z2": 1336,
      "thick": 6,
      "h_m": 3.8,
      "h_source": "measured:v3/f_0078(3.75-3.89m)",
      "openings": [
        {
          "from": 1242,
          "to": 1330,
          "type": "passage",
          "h_m": 3.4,
          "evidence": "v3/f_0095.jpg",
          "note": "wide opening Kitchen <-> Terrace"
        }
      ]
    },
    {
      "id": "w_kitchen_south_w",
      "floor": "ground",
      "x1": 853,
      "z1": 1336,
      "x2": 958,
      "z2": 1336,
      "thick": 6,
      "h_m": 3.8,
      "h_source": "measured:v3/f_0078",
      "openings": [
        {
          "from": 860,
          "to": 952,
          "type": "closed_glass",
          "h_m": 3.3,
          "evidence": "v3/f_0060.jpg"
        }
      ]
    },
    {
      "id": "w_kitchen_bay_w",
      "floor": "ground",
      "x1": 958,
      "z1": 1336,
      "x2": 958,
      "z2": 1368,
      "thick": 6,
      "h_m": 3.8,
      "h_source": "measured:v3/f_0078",
      "openings": []
    },
    {
      "id": "w_kitchen_bay_s",
      "floor": "ground",
      "x1": 958,
      "z1": 1368,
      "x2": 1176,
      "z2": 1368,
      "thick": 6,
      "h_m": 3.8,
      "h_source": "measured:v3/f_0078",
      "openings": [
        {
          "from": 965,
          "to": 1170,
          "type": "closed_glass",
          "h_m": 3.3,
          "evidence": "v3/f_0060.jpg",
          "note": "south panoramic glass bay"
        }
      ]
    },
    {
      "id": "w_kitchen_bay_e",
      "floor": "ground",
      "x1": 1176,
      "z1": 1332,
      "x2": 1176,
      "z2": 1368,
      "thick": 6,
      "h_m": 3.8,
      "h_source": "measured:v3/f_0078",
      "openings": []
    },
    {
      "id": "w_kitchen_south_e",
      "floor": "ground",
      "x1": 1176,
      "z1": 1332,
      "x2": 1379,
      "z2": 1332,
      "thick": 6,
      "h_m": 3.8,
      "h_source": "measured:v3/f_0078",
      "openings": [
        {
          "from": 1185,
          "to": 1370,
          "type": "closed_glass",
          "h_m": 3.3,
          "evidence": "v3/f_0055.jpg"
        }
      ]
    },
    {
      "id": "w_kitchen_east",
      "floor": "ground",
      "x1": 1379,
      "z1": 1148,
      "x2": 1379,
      "z2": 1332,
      "thick": 6,
      "h_m": 3.8,
      "h_source": "measured:v3/f_0078",
      "openings": [
        {
          "from": 1154,
          "to": 1200,
          "type": "closed_glass",
          "h_m": 3.3,
          "evidence": "v5/f_0056.jpg"
        },
        {
          "from": 1200,
          "to": 1285,
          "type": "passage",
          "h_m": 3.3,
          "evidence": "v5/f_0062.jpg",
          "note": "wide opening Kitchen <-> East Garden south walk"
        }
      ]
    },
    {
      "id": "w_suite_west",
      "floor": "ground",
      "x1": 1184,
      "z1": 658,
      "x2": 1184,
      "z2": 1093,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:v4/f_0001(lintel 3.06-3.18m)",
      "openings": [
        {
          "from": 680,
          "to": 755,
          "type": "passage",
          "h_m": 3.1,
          "evidence": "v4/f_0005.jpg",
          "note": "sliding glass door Pool <-> Suite"
        },
        {
          "from": 755,
          "to": 825,
          "type": "closed_glass",
          "h_m": 3.1,
          "evidence": "v4/f_0018.jpg"
        },
        {
          "from": 845,
          "to": 945,
          "type": "passage",
          "h_m": 3.1,
          "evidence": "v4/f_0070.jpg",
          "note": "open passage Pool <-> Bathroom hall"
        }
      ]
    },
    {
      "id": "w_suite_north",
      "floor": "ground",
      "x1": 1184,
      "z1": 658,
      "x2": 1452,
      "z2": 658,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_east_y",
      "openings": []
    },
    {
      "id": "w_suite_east",
      "floor": "ground",
      "x1": 1452,
      "z1": 658,
      "x2": 1452,
      "z2": 825,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_east_y",
      "openings": [
        {
          "from": 715,
          "to": 785,
          "type": "closed_glass",
          "h_m": 3.1,
          "evidence": "v4/f_0024.jpg",
          "note": "suite east window/wall"
        }
      ]
    },
    {
      "id": "w_bath_north_div",
      "floor": "ground",
      "x1": 1254,
      "z1": 825,
      "x2": 1406,
      "z2": 825,
      "thick": 6,
      "h_m": 3.4,
      "h_source": "estimated:v4/f_0030",
      "openings": []
    },
    {
      "id": "w_bath_north_e",
      "floor": "ground",
      "x1": 1440,
      "z1": 825,
      "x2": 1485,
      "z2": 825,
      "thick": 6,
      "h_m": 3.4,
      "h_source": "estimated:v4/f_0035",
      "openings": []
    },
    {
      "id": "w_bath_north_stub",
      "floor": "ground",
      "x1": 1452,
      "z1": 825,
      "x2": 1452,
      "z2": 845,
      "thick": 6,
      "h_m": 3.4,
      "h_source": "estimated:v4/f_0035",
      "openings": []
    },
    {
      "id": "w_bath_stair_w",
      "floor": "ground",
      "x1": 1263,
      "z1": 825,
      "x2": 1263,
      "z2": 874,
      "thick": 6,
      "h_m": 3.4,
      "h_source": "estimated:v6/f_0010",
      "openings": []
    },
    {
      "id": "w_bath_stair_s",
      "floor": "ground",
      "x1": 1263,
      "z1": 874,
      "x2": 1330,
      "z2": 874,
      "thick": 6,
      "h_m": 3.4,
      "h_source": "estimated:v6/f_0005",
      "openings": []
    },
    {
      "id": "w_bath_closet_v",
      "floor": "ground",
      "x1": 1380,
      "z1": 825,
      "x2": 1380,
      "z2": 890,
      "thick": 6,
      "h_m": 3.4,
      "h_source": "estimated:v4/f_0035",
      "openings": []
    },
    {
      "id": "w_bath_closet_hook",
      "floor": "ground",
      "x1": 1369,
      "z1": 874,
      "x2": 1380,
      "z2": 874,
      "thick": 6,
      "h_m": 3.4,
      "h_source": "estimated:v4/f_0035",
      "openings": []
    },
    {
      "id": "w_bath_east_bay",
      "floor": "ground",
      "x1": 1485,
      "z1": 825,
      "x2": 1485,
      "z2": 1041,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_east_y",
      "openings": [
        {
          "from": 865,
          "to": 995,
          "type": "closed_glass",
          "h_m": 3.1,
          "evidence": "v4/f_0035.jpg,v4/f_0050.jpg",
          "note": "bathroom panoramic glass overlooking east garden"
        }
      ]
    },
    {
      "id": "w_bath_east_niche_n",
      "floor": "ground",
      "x1": 1485,
      "z1": 806,
      "x2": 1506,
      "z2": 806,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_east_y",
      "openings": []
    },
    {
      "id": "w_bath_east_niche_e",
      "floor": "ground",
      "x1": 1506,
      "z1": 806,
      "x2": 1506,
      "z2": 825,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_east_y",
      "openings": []
    },
    {
      "id": "w_bath_east_niche_s",
      "floor": "ground",
      "x1": 1485,
      "z1": 853,
      "x2": 1510,
      "z2": 853,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_east_y",
      "openings": []
    },
    {
      "id": "w_bath_east_niche_e2",
      "floor": "ground",
      "x1": 1506,
      "z1": 825,
      "x2": 1506,
      "z2": 853,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_east_y",
      "openings": []
    },
    {
      "id": "w_suite_ne_stub",
      "floor": "ground",
      "x1": 1485,
      "z1": 670,
      "x2": 1485,
      "z2": 712,
      "thick": 6,
      "h_m": 3.9,
      "h_source": "measured:floor1_east_y",
      "openings": []
    },
    {
      "id": "w_east_stair_south",
      "floor": "ground",
      "x1": 1274,
      "z1": 1148,
      "x2": 1578,
      "z2": 1148,
      "thick": 6,
      "h_m": 2.6,
      "h_source": "estimated:v5/f_0072",
      "openings": []
    },
    {
      "id": "w_f1e_corr_w",
      "floor": "floor1_east",
      "x1": 1274,
      "z1": 825,
      "x2": 1274,
      "z2": 1030,
      "thick": 6,
      "h_m": 4,
      "h_source": "measured:v5/f_0095(3.99-4.14m)",
      "openings": [
        {
          "from": 885,
          "to": 955,
          "type": "passage",
          "h_m": 3.2,
          "evidence": "v5/f_0095.jpg",
          "note": "East Roof corridor E-W opening"
        }
      ]
    },
    {
      "id": "w_f1e_corr_e",
      "floor": "floor1_east",
      "x1": 1370,
      "z1": 825,
      "x2": 1370,
      "z2": 1030,
      "thick": 6,
      "h_m": 4,
      "h_source": "measured:v5/f_0095(3.99-4.14m)",
      "openings": [
        {
          "from": 885,
          "to": 955,
          "type": "passage",
          "h_m": 3.2,
          "evidence": "v5/f_0095.jpg",
          "note": "East Roof corridor E-W opening"
        }
      ]
    },
    {
      "id": "w_terr_s_stair_link",
      "floor": "ground",
      "x1": 592,
      "z1": 1020,
      "x2": 592,
      "z2": 1089,
      "thick": 8,
      "h_m": 3.9,
      "h_source": "measured:floor1_west_y",
      "openings": [
        {
          "from": 1024,
          "to": 1084,
          "type": "passage",
          "h_m": 3.2,
          "evidence": "v1/f_0046.jpg,v1/f_0082.jpg",
          "note": "covered passage under south balcony west entrance"
        }
      ]
    },
    {
      "id": "w_terr_s_stair_n",
      "floor": "ground",
      "x1": 576,
      "z1": 1089,
      "x2": 666,
      "z2": 1089,
      "thick": 8,
      "h_m": 2.4,
      "h_source": "estimated:v1/f_0065",
      "openings": []
    }
  ],
  "solids": [
    {
      "id": "s_nw_portico",
      "floor": "ground",
      "h_m": 4.6,
      "h_source": "estimated:v1/f_0001,v1/f_0012",
      "polygon": [
        [
          333,
          678
        ],
        [
          412,
          678
        ],
        [
          412,
          789
        ],
        [
          301,
          789
        ],
        [
          301,
          710
        ],
        [
          312,
          688
        ]
      ],
      "note": "Open high white portico with corner columns & roof slab (v1/f_0001, v1/f_0012), NOT closed cabana",
      "type": "open_portico"
    },
    {
      "id": "s_lounge_core_L",
      "floor": "ground",
      "h_m": 7.5,
      "h_source": "estimated:v2/f_0015",
      "polygon": [
        [
          765,
          779
        ],
        [
          854,
          779
        ],
        [
          854,
          983
        ],
        [
          809,
          983
        ],
        [
          809,
          835
        ],
        [
          765,
          835
        ]
      ],
      "note": "Lounge central L-core (hatched), elevator shaft free"
    },
    {
      "id": "s_lounge_kitchen_hatch",
      "floor": "ground",
      "h_m": 3.9,
      "h_source": "measured:floor1_west_y",
      "polygon": [
        [
          800,
          1020
        ],
        [
          944,
          1020
        ],
        [
          944,
          1148
        ],
        [
          764,
          1148
        ],
        [
          764,
          1084
        ],
        [
          800,
          1084
        ]
      ],
      "note": "hatched cover/core between Lounge and Kitchen"
    },
    {
      "id": "s_terraco_south_planter",
      "floor": "ground",
      "h_m": 1,
      "h_source": "estimated:v1/f_0065",
      "rect": [
        561,
        1309,
        596,
        1331
      ],
      "note": "small hatched planter on south edge of Terrace"
    },
    {
      "id": "s_pool_kitchen_divider",
      "floor": "ground",
      "h_m": 3.8,
      "h_source": "measured:v3/f_0078",
      "rect": [
        1017,
        1052,
        1115,
        1078
      ],
      "note": "hatched feature wall between Pool and Kitchen"
    },
    {
      "id": "s_kitchen_pillar",
      "floor": "ground",
      "h_m": 3.8,
      "h_source": "measured:v3/f_0095",
      "rect": [
        927,
        1219,
        967,
        1263
      ],
      "note": "hatched fireplace/column in Kitchen"
    },
    {
      "id": "s_east_core_sw",
      "floor": "ground",
      "h_m": 3.9,
      "h_source": "measured:floor1_east_y",
      "polygon": [
        [
          1184,
          970
        ],
        [
          1263,
          970
        ],
        [
          1263,
          956
        ],
        [
          1274,
          956
        ],
        [
          1274,
          1143
        ],
        [
          1232,
          1093
        ],
        [
          1184,
          1093
        ]
      ],
      "note": "chamfered SW hatched core of East building"
    },
    {
      "id": "s_east_core_se",
      "floor": "ground",
      "h_m": 3.9,
      "h_source": "measured:floor1_east_y",
      "polygon": [
        [
          1370,
          954
        ],
        [
          1382,
          954
        ],
        [
          1382,
          1018
        ],
        [
          1415,
          1041
        ],
        [
          1485,
          1041
        ],
        [
          1485,
          998
        ],
        [
          1512,
          998
        ],
        [
          1512,
          1043
        ],
        [
          1600,
          1043
        ],
        [
          1600,
          1080
        ],
        [
          1415,
          1080
        ],
        [
          1370,
          1031
        ]
      ],
      "note": "chamfered SE hatched core wrapping Bathroom & East Stair north side"
    },
    {
      "id": "s_east_core_ne",
      "floor": "ground",
      "h_m": 3.9,
      "h_source": "measured:floor1_east_y",
      "polygon": [
        [
          1452,
          712
        ],
        [
          1485,
          712
        ],
        [
          1485,
          726
        ],
        [
          1538,
          726
        ],
        [
          1538,
          763
        ],
        [
          1520,
          780
        ],
        [
          1485,
          780
        ],
        [
          1485,
          806
        ],
        [
          1452,
          806
        ]
      ],
      "note": "chamfered NE hatched block beside Suite"
    },
    {
      "id": "s_east_planter_ne",
      "floor": "ground",
      "h_m": 1.8,
      "h_source": "estimated:v5/f_0035",
      "polygon": [
        [
          1708,
          670
        ],
        [
          1906,
          670
        ],
        [
          1906,
          998
        ],
        [
          1783,
          998
        ],
        [
          1783,
          793
        ],
        [
          1708,
          793
        ]
      ],
      "note": "NE raised L-planter (hatched)"
    },
    {
      "id": "s_east_planter_se",
      "floor": "ground",
      "h_m": 1.8,
      "h_source": "estimated:v5/f_0035",
      "rect": [
        1781,
        1116,
        1906,
        1288
      ],
      "note": "SE raised planter (hatched)"
    },
    {
      "id": "s_west_landing_podium",
      "floor": "ground",
      "rect": [
        500,
        905,
        598,
        1020
      ],
      "h_m": 3.9,
      "h_source": "measured:floor1_west_y",
      "note": "Solid stone/mosaic podium supporting West Landing (v1/f_0044, v1/f_0046); no tunnel beneath"
    }
  ],
  "furniture": [
    {
      "id": "furn_heli_planter_tree",
      "floor": "ground",
      "rect": [
        479,
        746,
        532,
        798
      ],
      "h_m": 0.85,
      "note": "Square stone planter with central pine tree (v1/f_0012), NOT firepit",
      "evidence": "v1/f_0012.jpg"
    },
    {
      "id": "furn_lounge_piano",
      "floor": "ground",
      "polygon": [
        [
          668,
          738
        ],
        [
          685,
          714
        ],
        [
          718,
          734
        ],
        [
          716,
          748
        ],
        [
          688,
          746
        ],
        [
          668,
          742
        ]
      ],
      "h_m": 1,
      "note": "Grand piano in Lounge (M04)"
    },
    {
      "id": "furn_lounge_bar_L",
      "floor": "ground",
      "polygon": [
        [
          638,
          819
        ],
        [
          694,
          819
        ],
        [
          694,
          845
        ],
        [
          656,
          845
        ],
        [
          656,
          936
        ],
        [
          638,
          936
        ]
      ],
      "h_m": 1.05,
      "note": "Lounge L-shaped bar/sofa (M12)"
    },
    {
      "id": "furn_gym_table",
      "floor": "ground",
      "rect": [
        879,
        748,
        907,
        794
      ],
      "h_m": 0.85,
      "note": "Pool table / gym bench (M07)"
    },
    {
      "id": "furn_terraco_sofa_L",
      "floor": "ground",
      "polygon": [
        [
          554,
          1200
        ],
        [
          626,
          1200
        ],
        [
          626,
          1233
        ],
        [
          610,
          1233
        ],
        [
          610,
          1214
        ],
        [
          554,
          1214
        ]
      ],
      "h_m": 0.75,
      "note": "Terrace L-sofa (M25)"
    },
    {
      "id": "furn_terraco_table_sw",
      "floor": "ground",
      "rect": [
        533,
        1228,
        551,
        1245
      ],
      "h_m": 0.5,
      "note": "Terrace side table (M26)"
    },
    {
      "id": "furn_terraco_bench_s",
      "floor": "ground",
      "rect": [
        662,
        1318,
        715,
        1335
      ],
      "h_m": 0.5,
      "note": "Terrace south bench (M32)"
    },
    {
      "id": "furn_terraco_sofa_e",
      "floor": "ground",
      "rect": [
        738,
        1261,
        764,
        1317
      ],
      "h_m": 0.75,
      "note": "Terrace east sofa (M28)"
    },
    {
      "id": "furn_kitchen_table_c",
      "floor": "ground",
      "rect": [
        1036,
        1171,
        1074,
        1248
      ],
      "h_m": 0.8,
      "note": "Kitchen central dining table (M23)"
    },
    {
      "id": "furn_kitchen_table_s",
      "floor": "ground",
      "rect": [
        1026,
        1301,
        1098,
        1337
      ],
      "h_m": 0.8,
      "note": "Kitchen south console/table (M31)"
    },
    {
      "id": "furn_kitchen_bar_oval",
      "floor": "ground",
      "polygon": [
        [
          1117,
          1150
        ],
        [
          1188,
          1150
        ],
        [
          1203,
          1168
        ],
        [
          1213,
          1200
        ],
        [
          1212,
          1236
        ],
        [
          1201,
          1268
        ],
        [
          1182,
          1284
        ],
        [
          1162,
          1277
        ],
        [
          1148,
          1254
        ],
        [
          1144,
          1226
        ],
        [
          1130,
          1226
        ],
        [
          1130,
          1188
        ],
        [
          1117,
          1188
        ]
      ],
      "h_m": 1.1,
      "note": "Kitchen curved oval bar (M20)"
    },
    {
      "id": "furn_kitchen_bar_counter",
      "floor": "ground",
      "polygon": [
        [
          1156,
          1138
        ],
        [
          1188,
          1134
        ],
        [
          1212,
          1152
        ],
        [
          1226,
          1195
        ],
        [
          1225,
          1245
        ],
        [
          1208,
          1283
        ],
        [
          1183,
          1295
        ],
        [
          1156,
          1285
        ],
        [
          1138,
          1255
        ],
        [
          1134,
          1226
        ]
      ],
      "h_m": 1,
      "note": "Kitchen oval bar outer counter rim (M20)"
    },
    {
      "id": "furn_kitchen_island_e",
      "floor": "ground",
      "polygon": [
        [
          1286,
          1190
        ],
        [
          1317,
          1190
        ],
        [
          1317,
          1264
        ],
        [
          1301,
          1264
        ],
        [
          1301,
          1205
        ],
        [
          1286,
          1205
        ]
      ],
      "h_m": 1,
      "note": "Kitchen east counter (M24)"
    },
    {
      "id": "furn_pool_lounger",
      "floor": "ground",
      "rect": [
        1164,
        795,
        1178,
        849
      ],
      "h_m": 0.45,
      "note": "Poolside lounger (M11)"
    },
    {
      "id": "furn_suite_sofa_w",
      "floor": "ground",
      "rect": [
        1218,
        754,
        1261,
        770
      ],
      "h_m": 0.75,
      "note": "Suite sofa west (M08)"
    },
    {
      "id": "furn_suite_sofa_n1",
      "floor": "ground",
      "rect": [
        1271,
        701,
        1287,
        743
      ],
      "h_m": 0.75,
      "note": "Suite red sofa NW (M02)"
    },
    {
      "id": "furn_suite_sofa_n2",
      "floor": "ground",
      "rect": [
        1394,
        706,
        1408,
        750
      ],
      "h_m": 0.75,
      "note": "Suite sofa NE (M03)"
    },
    {
      "id": "furn_suite_bed",
      "floor": "ground",
      "rect": [
        1344,
        780,
        1381,
        819
      ],
      "h_m": 0.65,
      "note": "Suite center bed/console (M10)"
    },
    {
      "id": "furn_garden_firepit",
      "floor": "ground",
      "rect": [
        1600,
        905,
        1641,
        943
      ],
      "h_m": 0.6,
      "note": "East Garden central firepit (M15)"
    },
    {
      "id": "furn_garden_chair_nw",
      "floor": "ground",
      "polygon": [
        [
          1564,
          875
        ],
        [
          1598,
          875
        ],
        [
          1598,
          889
        ],
        [
          1578,
          889
        ],
        [
          1578,
          908
        ],
        [
          1564,
          908
        ]
      ],
      "h_m": 0.75,
      "note": "Firepit L-chair NW (M13)"
    },
    {
      "id": "furn_garden_chair_ne",
      "floor": "ground",
      "polygon": [
        [
          1643,
          875
        ],
        [
          1677,
          875
        ],
        [
          1677,
          908
        ],
        [
          1663,
          908
        ],
        [
          1663,
          889
        ],
        [
          1643,
          889
        ]
      ],
      "h_m": 0.75,
      "note": "Firepit L-chair NE (M14)"
    },
    {
      "id": "furn_garden_chair_sw",
      "floor": "ground",
      "polygon": [
        [
          1564,
          938
        ],
        [
          1578,
          938
        ],
        [
          1578,
          959
        ],
        [
          1599,
          959
        ],
        [
          1599,
          972
        ],
        [
          1564,
          972
        ]
      ],
      "h_m": 0.75,
      "note": "Firepit L-chair SW (M16)"
    },
    {
      "id": "furn_garden_chair_se",
      "floor": "ground",
      "polygon": [
        [
          1663,
          938
        ],
        [
          1677,
          938
        ],
        [
          1677,
          972
        ],
        [
          1642,
          972
        ],
        [
          1642,
          959
        ],
        [
          1663,
          959
        ]
      ],
      "h_m": 0.75,
      "note": "Firepit L-chair SE (M17)"
    },
    {
      "id": "furn_garden_fountain_e",
      "floor": "ground",
      "shape": "circle",
      "cx": 1862,
      "cz": 1028,
      "r": 17,
      "h_m": 0.8,
      "note": "East garden octagonal table/fountain (M18)"
    },
    {
      "id": "furn_garden_bench_nw",
      "floor": "ground",
      "rect": [
        1402,
        1155,
        1452,
        1174
      ],
      "h_m": 0.6,
      "note": "Garden south walk bench NW (M21)"
    },
    {
      "id": "furn_garden_bench_ne",
      "floor": "ground",
      "rect": [
        1517,
        1155,
        1567,
        1175
      ],
      "h_m": 0.6,
      "note": "Garden south walk bench NE (M22)"
    },
    {
      "id": "furn_garden_bench_sw",
      "floor": "ground",
      "rect": [
        1402,
        1263,
        1452,
        1287
      ],
      "h_m": 0.6,
      "note": "Garden south walk bench SW (M29)"
    },
    {
      "id": "furn_garden_bench_se",
      "floor": "ground",
      "rect": [
        1517,
        1262,
        1568,
        1287
      ],
      "h_m": 0.6,
      "note": "Garden south walk bench SE (M30)"
    }
  ],
  "roofs": [
    {
      "id": "r_west_main",
      "rect": [
        598,
        653,
        944,
        1020
      ],
      "y_m": 7.6,
      "h_source": "estimated:3.9+3.5+0.2 slab",
      "note": "Main roof over Lounge + Office + 1st floor corridor"
    },
    {
      "id": "r_kitchen",
      "rect": [
        853,
        1052,
        1380,
        1370
      ],
      "y_m": 4,
      "h_source": "measured:v3/f_0078 ceiling 3.8m + slab",
      "note": "Roof over Kitchen"
    },
    {
      "id": "r_east_building",
      "rect": [
        1184,
        658,
        1485,
        1148
      ],
      "y_m": 3.9,
      "h_source": "measured:floor1_east_y",
      "note": "Walkable East Roof deck over Suite + Bathroom"
    },
    {
      "id": "r_east_corridor_top",
      "rect": [
        1274,
        825,
        1370,
        1030
      ],
      "y_m": 8,
      "h_source": "measured:v5/f_0095(3.9+4.0m)",
      "note": "Upper roof over East Roof central corridor"
    },
    {
      "id": "r_terraco_pergola",
      "rect": [
        598,
        1020,
        798,
        1238
      ],
      "y_m": 3.9,
      "h_source": "measured:floor1_west_y",
      "note": "South Balcony deck acting as ceiling over Terrace north"
    },
    {
      "id": "r_pool_south_overhang",
      "rect": [
        944,
        936,
        1184,
        1052
      ],
      "y_m": 4,
      "h_source": "measured:v3/f_0078,tout.png",
      "note": "Ceiling overhang extending north to z=936 over south end of Pool, with wooden ceiling recess (tout.png, v3/f_0035)"
    }
  ],
  "stairs": [
    {
      "id": "st_heli_north",
      "from": "ground",
      "to": "floor1_west",
      "rect": [
        423,
        861,
        525,
        905
      ],
      "ascend_dir": "+X",
      "steps": 18,
      "evidence": "v1/f_0018.jpg..v1/f_0022.jpg",
      "note": "102 px (7.14 m) horizontal run for 3.9 m rise (~28.6 deg), measured from v1 trajectory"
    },
    {
      "id": "st_terraco_south",
      "from": "ground",
      "to": "floor1_west",
      "rect": [
        576,
        1093,
        666,
        1158
      ],
      "ascend_dir": "+X",
      "steps": 18,
      "evidence": "v1/f_0065.jpg"
    },
    {
      "id": "st_lounge_interior",
      "from": "ground",
      "to": "floor1_west",
      "rect": [
        768,
        741,
        854,
        779
      ],
      "ascend_dir": "+X",
      "steps": 18,
      "evidence": "v2/f_0040.jpg"
    },
    {
      "id": "st_east_garden",
      "from": "ground",
      "to": "floor1_east",
      "rect": [
        1480,
        1080,
        1580,
        1148
      ],
      "ascend_dir": "-X",
      "steps": 18,
      "evidence": "v5/f_0072.jpg,v5/f_0075.jpg"
    },
    {
      "id": "st_bath_panic",
      "from": "ground",
      "to": "underground",
      "rect": [
        1263,
        825,
        1340,
        874
      ],
      "ascend_dir": "+X",
      "steps": 17,
      "evidence": "v6/f_0010.jpg"
    },
    {
      "id": "st_elev_shaft",
      "from": "underground",
      "to": "ground",
      "rect": [
        765,
        835,
        875,
        877
      ],
      "ascend_dir": "-X",
      "steps": 0,
      "type": "walkable_ramp_in_shaft",
      "evidence": "v6/f_0054.jpg,v6/f_0056.jpg,v6/f_0058.jpg,v6/f_0062.jpg",
      "note": "Links Underground (-3.6m) to Ground Lounge (0.0m); uses walkable ramp in Docao Shooter"
    }
  ],
  "spawns": {
    "west_zone_icon_center": [
      302,
      999
    ],
    "west_points": [
      [
        210,
        1017
      ],
      [
        250,
        965
      ],
      [
        250,
        1068
      ],
      [
        320,
        955
      ],
      [
        320,
        1065
      ],
      [
        360,
        1017
      ]
    ],
    "east_zone_icon_center": [
      1699,
      1109
    ],
    "east_points": [
      [
        1630,
        1070
      ],
      [
        1699,
        1070
      ],
      [
        1740,
        1070
      ],
      [
        1630,
        1140
      ],
      [
        1699,
        1150
      ],
      [
        1740,
        1140
      ]
    ]
  },
  "tacmap_annotations": {
    "dotted_lines": [
      {
        "id": "dot_office_mezz",
        "x1": 598,
        "z1": 790,
        "x2": 764,
        "z2": 790,
        "meaning": "1st floor Office north glass overhang over Lounge piano"
      },
      {
        "id": "dot_lounge_corr_n",
        "x1": 854,
        "z1": 741,
        "x2": 912,
        "z2": 741,
        "meaning": "1st floor corridor north edge"
      },
      {
        "id": "dot_lounge_corr_e",
        "x1": 912,
        "z1": 741,
        "x2": 912,
        "z2": 876,
        "meaning": "1st floor corridor east edge / underground link"
      },
      {
        "id": "dot_pool_tunnel_n",
        "x1": 912,
        "z1": 876,
        "x2": 1274,
        "z2": 876,
        "meaning": "North edge (z=876) of tacmap schematic dotted band linking west corridor/elevator shaft to Bathroom stair"
      },
      {
        "id": "dot_pool_tunnel_s",
        "x1": 924,
        "z1": 936,
        "x2": 1274,
        "z2": 936,
        "meaning": "South edge (z=936) coinciding with north edge of Kitchen/Patio ceiling overhang over south tip of Pool (tout.png, v3/f_0035)"
      },
      {
        "id": "dot_f1w_overhang_e",
        "x1": 924,
        "z1": 936,
        "x2": 924,
        "z2": 1020,
        "meaning": "1st floor overhang edge"
      },
      {
        "id": "dot_f1w_overhang_s",
        "x1": 800,
        "z1": 1020,
        "x2": 924,
        "z2": 1020,
        "meaning": "1st floor corridor south overhang"
      },
      {
        "id": "dot_balcony_w",
        "x1": 666,
        "z1": 1158,
        "x2": 666,
        "z2": 1238,
        "meaning": "South Balcony / pergola west overhang"
      },
      {
        "id": "dot_balcony_s",
        "x1": 666,
        "z1": 1238,
        "x2": 798,
        "z2": 1238,
        "meaning": "South Balcony / pergola south overhang"
      }
    ]
  },
  "coverage_metric_5px": {
    "bright_lines_pct": 99.4,
    "red_boundary_pct": 97.96,
    "furniture_pool_pct": 96.97,
    "total_all_lines_pct": 98.25,
    "counts": {
      "bright": [
        35054,
        35265
      ],
      "red": [
        42456,
        43341
      ],
      "furniture": [
        20951,
        21605
      ],
      "total": [
        98461,
        100211
      ]
    }
  }
};
