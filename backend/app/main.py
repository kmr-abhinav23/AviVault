from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base, SessionLocal
from app import models
from app.routers import tabs, labels, shortcuts, notes, search, trash, backup, settings, activity, attachments

# Create database tables
Base.metadata.create_all(bind=engine)

def seed_initial_data():
    db = SessionLocal()
    try:
        if db.query(models.Tab).count() == 0:
            # Seed default tabs
            college_tab = models.Tab(
                name="College & Education",
                icon="GraduationCap",
                color="#8b5cf6",
                description="University portals, LMS, examination & library shortcuts",
                sort_order=1
            )
            dev_tab = models.Tab(
                name="Development & Tools",
                icon="Code",
                color="#0284c7",
                description="GitHub, cloud services, Vercel, API dashboards & docs",
                sort_order=2
            )
            finance_tab = models.Tab(
                name="Finance & Banking",
                icon="Landmark",
                color="#10b981",
                description="Banking dashboards, investment portals & tax services",
                sort_order=3
            )
            db.add_all([college_tab, dev_tab, finance_tab])
            db.flush()

            # Seed default labels
            uni_label = models.Label(
                tab_id=college_tab.id,
                name="University Portals",
                icon="School",
                color="#ec4899",
                description="Gauhati University & Student Dashboards",
                sort_order=1
            )
            db.add(uni_label)
            db.flush()

            # Seed sample shortcuts
            github_sc = models.Shortcut(
                tab_id=dev_tab.id,
                name="GitHub Workspace",
                description="Primary code repositories and development pipelines",
                icon="Github",
                color="#0f172a",
                tags='["dev", "code", "git"]',
                is_favorite=True,
                is_pinned=True,
                sort_order=1
            )
            db.add(github_sc)
            db.flush()

            db.add(models.ShortcutURL(
                shortcut_id=github_sc.id,
                title="GitHub Main",
                url="https://github.com",
                is_primary=True,
                sort_order=1
            ))
            db.add(models.ShortcutURL(
                shortcut_id=github_sc.id,
                title="Gists",
                url="https://gist.github.com",
                is_primary=False,
                sort_order=2
            ))

            uni_sc = models.Shortcut(
                tab_id=college_tab.id,
                label_id=uni_label.id,
                name="Gauhati University Portal",
                description="Student examination portal & results dashboard",
                icon="GraduationCap",
                color="#8b5cf6",
                tags='["university", "exam", "portal"]',
                is_favorite=True,
                is_pinned=True,
                sort_order=1
            )
            db.add(uni_sc)
            db.flush()

            db.add(models.ShortcutURL(
                shortcut_id=uni_sc.id,
                title="Student Portal",
                url="https://portal.gu.ac.in",
                is_primary=True,
                sort_order=1
            ))
            db.add(models.ShortcutURL(
                shortcut_id=uni_sc.id,
                title="Examination Results",
                url="https://results.gu.ac.in",
                is_primary=False,
                sort_order=2
            ))

            db.commit()
    except Exception as e:
        db.rollback()
        print("Seed error:", e)
    finally:
        db.close()

seed_initial_data()

app = FastAPI(
    title="AviVault API",
    description="Backend API for AviVault — Your Personal Shortcut & Credential Vault",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tabs.router)
app.include_router(labels.router)
app.include_router(shortcuts.router)
app.include_router(notes.router)
app.include_router(search.router)
app.include_router(trash.router)
app.include_router(backup.router)
app.include_router(settings.router)
app.include_router(activity.router)
app.include_router(attachments.router)

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "app": "AviVault",
        "tagline": "Your Personal Shortcut & Credential Vault",
        "version": "1.0.0"
    }
