from django.contrib import admin
from .models import (
    Profile,
    WorkExperience,
    Education,
    Skill,
    Certification,
    Project,
    Language,
)


class WorkExperienceInline(admin.TabularInline):
    model = WorkExperience
    extra = 1


class EducationInline(admin.TabularInline):
    model = Education
    extra = 1


class SkillInline(admin.TabularInline):
    model = Skill
    extra = 1


class CertificationInline(admin.TabularInline):
    model = Certification
    extra = 1


class ProjectInline(admin.TabularInline):
    model = Project
    extra = 1


class LanguageInline(admin.TabularInline):
    model = Language
    extra = 1


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ['full_name', 'email', 'headline', 'location', 'updated_at']
    search_fields = ['first_name', 'last_name', 'email', 'headline', 'location']
    list_filter = ['location', 'created_at']
    inlines = [
        WorkExperienceInline,
        EducationInline,
        SkillInline,
        CertificationInline,
        ProjectInline,
        LanguageInline,
    ]


admin.site.register(WorkExperience)
admin.site.register(Education)
admin.site.register(Skill)
admin.site.register(Certification)
admin.site.register(Project)
admin.site.register(Language)
