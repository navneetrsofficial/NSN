from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('streaks', '0001_initial'),
    ]

    operations = [
        migrations.AlterField(
            model_name='userstreak',
            name='current_streak',
            field=models.IntegerField(default=0),
        ),
        migrations.AlterField(
            model_name='userstreak',
            name='freeze_count',
            field=models.IntegerField(default=0),
        ),
        migrations.AlterField(
            model_name='userstreak',
            name='longest_streak',
            field=models.IntegerField(default=0),
        ),
    ]
