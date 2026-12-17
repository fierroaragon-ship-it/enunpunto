-- Run once against the original single-recipient schema before upgrading the Worker.
DROP TRIGGER enqueue;
ALTER TABLE deliveries RENAME TO deliveries_previous;
CREATE TABLE IF NOT EXISTS deliveries(
 id TEXT NOT NULL REFERENCES inquiries(id),
 recipient TEXT NOT NULL DEFAULT 'fierroaragon@gmail.com'
   CHECK(recipient IN ('fierroaragon@gmail.com','fierroomar@gmail.com')),
 state TEXT DEFAULT 'pending',
 attempts INTEGER DEFAULT 0,due INTEGER DEFAULT(unixepoch()),updated INTEGER DEFAULT(unixepoch()),error TEXT,
 PRIMARY KEY(id,recipient)
);
INSERT INTO deliveries(id,state,attempts,due,updated,error)
 SELECT id,state,attempts,due,updated,error FROM deliveries_previous;
DROP TABLE deliveries_previous;
CREATE INDEX IF NOT EXISTS pending ON deliveries(state,due);
CREATE TRIGGER IF NOT EXISTS enqueue AFTER INSERT ON inquiries BEGIN
 INSERT INTO deliveries(id) VALUES(NEW.id);
 INSERT INTO metrics VALUES(date('now'),NEW.lang,NEW.project,'saved',1)
 ON CONFLICT DO UPDATE SET total=total+1;
END;
