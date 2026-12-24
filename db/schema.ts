import {sqliteTable,text,integer} from "drizzle-orm/sqlite-core";
export const posts=sqliteTable("posts",{id:text("id").primaryKey(),title:text("title").notNull(),body:text("body").notNull(),status:text("status").notNull(),createdAt:integer("created_at").notNull(),updatedAt:integer("updated_at").notNull(),publishedAt:integer("published_at")});
export const media=sqliteTable("media",{id:text("id").primaryKey(),type:text("type").notNull(),createdAt:integer("created_at").notNull()});export const owner=sqliteTable("owner",{slot:integer("slot").primaryKey(),userId:text("user_id").notNull()});
