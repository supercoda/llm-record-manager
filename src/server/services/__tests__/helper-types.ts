import {vi} from "vitest";


export type SelectQueryBuilder = {
    from: ReturnType<typeof vi.fn>;
};

export type SelectWithWhereQueryBuilder = {
    from: () => {
        where: ReturnType<typeof vi.fn>;
    };
};

export type SelectWithLimitQueryBuilder = {
    from: () => {
        limit: ReturnType<typeof vi.fn>;
    };
};

export type UpdateQueryBuilder = {
    set: () => {
        where: ReturnType<typeof vi.fn>;
    };
};

export type InsertQueryBuilder = {
    values: () => {
        returning: ReturnType<typeof vi.fn>;
    };
};

export type DeleteQueryBuilder = {
    where: ReturnType<typeof vi.fn>;
};