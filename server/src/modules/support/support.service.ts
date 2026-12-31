import {
    and,
    count,
    desc,
    eq,
  } from "drizzle-orm";
  import { AppError } from "../../utils/errors.js";
  import { db, schema as s } from "../../database/db.js";
  import { paginate, pageMeta } from "../../utils/paginate.js";
  
  type GetTicketsOptions = {
    userId: string;
    page?: unknown;
    limit?: unknown;
  };
  
  export async function getUserTickets(options: GetTicketsOptions) {
    const { page, limit, offset } = paginate(options);
  
    const condition = eq(s.supportTickets.userId, options.userId);
  
    const [tickets, totalResult] = await Promise.all([
      db
        .select()
        .from(s.supportTickets)
        .where(condition)
        .orderBy(desc(s.supportTickets.createdAt))
        .limit(limit)
        .offset(offset),
  
      db
        .select({ total: count() })
        .from(s.supportTickets)
        .where(condition),
    ]);
  
    return {
      data: tickets,
      meta: pageMeta(page, limit, totalResult[0]?.total ?? 0),
    };
  }

  type CreateTicketOptions = {
    userId: string;
    category: string;
    subject: string;
    text: string;
  };
  
  export async function createTicket(options: CreateTicketOptions) {
    return db.transaction(async (tx) => {
      const [ticket] = await tx
        .insert(s.supportTickets)
        .values({
          userId: options.userId,
          category: options.category,
          subject: options.subject,
        })
        .returning();
  
      const [message] = await tx
        .insert(s.supportMessages)
        .values({
          ticketId: ticket.id,
          senderId: options.userId,
          body: options.text,
        })
        .returning();
  
      return {
        data: {
          ...ticket,
          messages: [message],
        },
      };
    });
  }

  type GetTicketOptions = {
    ticketId: string;
    userId: string;
    isStaff?: boolean;
  };
  
  export async function getTicket(options: GetTicketOptions) {
    const conditions = [
      eq(s.supportTickets.id, options.ticketId),
    ];
  
    if (!options.isStaff) {
      conditions.push(
        eq(s.supportTickets.userId, options.userId),
      );
    }
  
    const [ticket] = await db
      .select()
      .from(s.supportTickets)
      .where(and(...conditions))
      .limit(1);
  
    if (!ticket) {
      throw new AppError(
        404,
        "NOT_FOUND",
        "Support ticket not found",
      );
    }
  
    const messages = await db
      .select()
      .from(s.supportMessages)
      .where(
        and(
          eq(s.supportMessages.ticketId, ticket.id),
          ...(options.isStaff
            ? []
            : [eq(s.supportMessages.internal, false)]),
        ),
      )
      .orderBy(s.supportMessages.createdAt);
  
    return {
      data: {
        ...ticket,
        messages,
      },
    };
  }




  type CreateTicketMessageOptions = {
    ticketId: string;
    userId: string;
    text: string;
    isStaff?: boolean;
  };
  
  export async function createTicketMessage(
    options: CreateTicketMessageOptions,
  ) {
    return db.transaction(async (tx) => {
      const conditions = [
        eq(s.supportTickets.id, options.ticketId),
      ];
  
      if (!options.isStaff) {
        conditions.push(
          eq(s.supportTickets.userId, options.userId),
        );
      }
  
      const [ticket] = await tx
        .select()
        .from(s.supportTickets)
        .where(and(...conditions))
        .limit(1);
  
      if (!ticket) {
        throw new AppError(
          404,
          "NOT_FOUND",
          "Support ticket not found",
        );
      }
  
      const [message] = await tx
        .insert(s.supportMessages)
        .values({
          ticketId: ticket.id,
          senderId: options.userId,
          body: options.text,
        })
        .returning();
  
      await tx
        .update(s.supportTickets)
        .set({
          updatedAt: new Date(),
        })
        .where(eq(s.supportTickets.id, ticket.id));
  
      return {
        data: message,
      };
    });
  }