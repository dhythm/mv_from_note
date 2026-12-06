import React from 'react';
import {C01} from './c01';
import {C02} from './c02';
import {C03} from './c03';
import {C04} from './c04';
import {C05} from './c05';
import {C06} from './c06';
import {C07} from './c07';
import {C08} from './c08';

export const CUT_COMPONENTS: Record<string, React.FC<{t: number; g0: number}>> = {
  '01': C01, '02': C02, '03': C03, '04': C04, '05': C05, '06': C06, '07': C07, '08': C08,
};
