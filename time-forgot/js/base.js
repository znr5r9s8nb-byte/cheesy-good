/* Time Forgot – small pieces the shared engine expects. The engine files (core, actors, levels, game, town...) come from the
   original open-town game in ../aurabreak; the parts of that game this one leaves out are stood in for here. */
'use strict';
const U = () => 0, perk = () => 0, unlocked = () => true, tally = () => { }, addXp = () => { };
const TAXI = { STOPS: [], map: null }, TOUR = {}, MAP = { tick() { } };
const FINISH = ['Factory', 'Arterial', 'Bone', 'Toxic', 'Gold', 'Void'];
