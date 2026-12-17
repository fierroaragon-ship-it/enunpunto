CREATE TABLE IF NOT EXISTS inquiries(
 id TEXT PRIMARY KEY, created INTEGER NOT NULL DEFAULT(unixepoch()),
 name TEXT NOT NULL,email TEXT NOT NULL,phone TEXT NOT NULL,callback INTEGER NOT NULL,
 lang TEXT NOT NULL, project TEXT NOT NULL,message TEXT NOT NULL,
 consent_version TEXT NOT NULL, fingerprint TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS recent ON inquiries(fingerprint,created);
CREATE TABLE IF NOT EXISTS deliveries(
 id TEXT NOT NULL REFERENCES inquiries(id),
 recipient TEXT NOT NULL DEFAULT 'fierroaragon@gmail.com'
   CHECK(recipient IN ('fierroaragon@gmail.com','fierroomar@gmail.com')),
 state TEXT DEFAULT 'pending',
 attempts INTEGER DEFAULT 0,due INTEGER DEFAULT(unixepoch()),updated INTEGER DEFAULT(unixepoch()),error TEXT,
 PRIMARY KEY(id,recipient)
);
CREATE INDEX IF NOT EXISTS pending ON deliveries(state,due);
CREATE TABLE IF NOT EXISTS metrics(
 day TEXT,lang TEXT,project TEXT,event TEXT,total INTEGER DEFAULT 1,
 PRIMARY KEY(day,lang,project,event)
) WITHOUT ROWID;
CREATE TRIGGER IF NOT EXISTS enqueue AFTER INSERT ON inquiries BEGIN
 INSERT INTO deliveries(id) VALUES(NEW.id);
 INSERT INTO metrics VALUES(date('now'),NEW.lang,NEW.project,'saved',1)
 ON CONFLICT DO UPDATE SET total=total+1;
END;
CREATE VIEW IF NOT EXISTS funnel AS
 SELECT day,lang,project,sum(total*(event='view')) AS views,
 sum(total*(event='start')) AS starts,sum(total*(event='saved')) AS submissions,
 sum(total*(event='error')) AS errors,
 max(0,sum(total*(event='start'))-sum(total*(event='saved'))) AS estimated_abandonments,
 sum(total*(event='whatsapp')) AS whatsapp,sum(total*(event='call')) AS calls,
 sum(total*(event='email')) AS emails
 FROM metrics GROUP BY day,lang,project;
CREATE TRIGGER IF NOT EXISTS enqueue_omar AFTER INSERT ON inquiries BEGIN
 INSERT INTO deliveries(id,recipient) VALUES(NEW.id,'fierroomar@gmail.com');
END;
