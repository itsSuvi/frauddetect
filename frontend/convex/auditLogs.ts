import { query } from "./_generated/server";

export const get = query({
  args: {},
  handler: async (ctx) => {
    const logs = await ctx.db.query("auditLogs").withIndex("by_timestamp").order("desc").take(50);
    return logs.map(l => ({ ...l, id: l._id }));
  },
});
