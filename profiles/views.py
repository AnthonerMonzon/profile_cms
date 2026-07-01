from rest_framework import viewsets, filters
from .models import (
    Profile,
    WorkExperience,
    Education,
    Skill,
    Certification,
    Project,
    Language,
)
from .serializers import (
    ProfileSerializer,
    WorkExperienceSerializer,
    EducationSerializer,
    SkillSerializer,
    CertificationSerializer,
    ProjectSerializer,
    LanguageSerializer,
)


class ProfileViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing profiles and their CV data.
    """
    queryset = Profile.objects.prefetch_related(
        'work_experiences',
        'education',
        'skills',
        'certifications',
        'projects',
        'languages',
    ).all()
    serializer_class = ProfileSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['first_name', 'last_name', 'email', 'headline', 'location']
    ordering_fields = ['created_at', 'updated_at', 'first_name', 'last_name']


class WorkExperienceViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing work experience entries.
    """
    queryset = WorkExperience.objects.all()
    serializer_class = WorkExperienceSerializer


class EducationViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing education entries.
    """
    queryset = Education.objects.all()
    serializer_class = EducationSerializer


class SkillViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing skills.
    """
    queryset = Skill.objects.all()
    serializer_class = SkillSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name']
    ordering_fields = ['name', 'proficiency']


class CertificationViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing certifications.
    """
    queryset = Certification.objects.all()
    serializer_class = CertificationSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'issuing_organization']
    ordering_fields = ['issue_date']


class ProjectViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing projects.
    """
    queryset = Project.objects.all()
    serializer_class = ProjectSerializer


class LanguageViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing languages.
    """
    queryset = Language.objects.all()
    serializer_class = LanguageSerializer
