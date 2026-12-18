'use strict';

const UnitConverter = (() => {
    const UNIT_DATA = {
        length: {
            m: 1, km: 1000, cm: 0.01, mm: 0.001,
            mile: 1609.344, yard: 0.9144, foot: 0.3048, inch: 0.0254
        },
        weight: {
            kg: 1, g: 0.001, mg: 0.000001, lb: 0.45359237, oz: 0.0283495231
        }
    };

    function convertTemp(from, to, v) {
        let c;
        if (from === 'c') c = v;
        else if (from === 'f') c = (v - 32) * 5 / 9;
        else c = v - 273.15;

        if (to === 'c') return c;
        if (to === 'f') return c * 9 / 5 + 32;
        return c + 273.15;
    }

    function convert(category, from, to, value) {
        if (!Number.isFinite(value)) throw new TypeError('Expected a finite value');
        if (category === 'temperature') {
            const keys = ['c','f','k'];
            if (!keys.includes(from) || !keys.includes(to)) throw new RangeError('Unknown unit');
            return convertTemp(from, to, value);
        }
        const factors = UNIT_DATA[category];
        if (!factors || !Number.isFinite(factors[from]) || !Number.isFinite(factors[to])) {
            throw new RangeError('Unknown unit');
        }
        return value * factors[from] / factors[to];
    }

    return Object.freeze({ convert, UNIT_DATA });
})();

if (typeof module !== 'undefined') module.exports = UnitConverter;
