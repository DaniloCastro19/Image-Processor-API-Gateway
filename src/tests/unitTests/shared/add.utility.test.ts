import { add } from "../../../ApplicationLayer/shared/add.utility";


// Happy path tests suite
describe("Add numbers Happy Path tests", () => {
    test("Adds 1 & 3 returns 4" , () => {
        expect(add(1,3)).toBe(4);
    });
    test("Adds -1 & -33 returns -34" , () => {
        expect(add(-1,-33)).toBe(-34);
    });

});

// Edge Case tests suite

describe("Add numbers Edge Cases tests", () => {
    test("Adding zero leaves unchanged" , () => {
        expect(add(123,0)).toBe(123);
        expect(add(1,0)).toBe(1);
    });

    test("Adding large integers (MAX_SAGE_INTEGER)" , () => {
        const max_number = Number.MAX_SAFE_INTEGER;
        const result = add(max_number, 1);
        expect(typeof result).toBe('number');
    });
});

// Negative tests suite
describe("Add numbers Negative tests", () => {
    test("null and undefined behavior" , () => {
        // @ts-ignore
        expect(add(null, 1)).toBe(1);
        // @ts-ignore
        expect(Number.isNaN(add(undefined,1))).toBe(true);
    });
});

