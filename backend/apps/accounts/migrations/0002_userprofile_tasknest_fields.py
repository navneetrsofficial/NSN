import random
from django.db import migrations, models


def populate_nsn_ids(apps, schema_editor):
    UserProfile = apps.get_model('accounts', 'UserProfile')
    used = set(
        UserProfile.objects.exclude(nsn_id__isnull=True).values_list('nsn_id', flat=True)
    )
    for profile in UserProfile.objects.filter(nsn_id__isnull=True):
        candidate = str(random.randint(1000000, 9999999))
        while candidate in used:
            candidate = str(random.randint(1000000, 9999999))
        used.add(candidate)
        profile.nsn_id = candidate
        profile.save(update_fields=['nsn_id'])


class Migration(migrations.Migration):

    dependencies = [
        ('accounts', '0001_initial'),
    ]

    operations = [
        migrations.AddField(
            model_name='userprofile',
            name='nsn_id',
            field=models.CharField(blank=True, max_length=7, null=True, unique=True),
        ),
        migrations.AddField(
            model_name='userprofile',
            name='pet_name',
            field=models.CharField(default='Cosmic Dragon', max_length=100),
        ),
        migrations.AddField(
            model_name='userprofile',
            name='pet_species',
            field=models.CharField(default='dragon', max_length=50),
        ),
        migrations.AlterField(
            model_name='userprofile',
            name='avatar_preset',
            field=models.CharField(default='cyber-warrior', max_length=50),
        ),
        migrations.AlterField(
            model_name='userprofile',
            name='bio',
            field=models.TextField(blank=True, default='Leveling up daily through deep focus and relentless execution.'),
        ),
        migrations.AlterField(
            model_name='userprofile',
            name='theme_preference',
            field=models.CharField(default='Gothic Noir', max_length=50),
        ),
        migrations.AlterField(
            model_name='userprofile',
            name='title',
            field=models.CharField(default='Challenger', max_length=100),
        ),
        migrations.RunPython(populate_nsn_ids, migrations.RunPython.noop),
    ]
