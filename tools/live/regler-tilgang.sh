#!/bin/bash
# Lar GitHub Actions legge ut databasereglene uten lagret nøkkel. Kjøres én gang i Cloud Shell, etter utlegging.sh:
#   bash regler-tilgang.sh <firebase-prosjekt> <repo-id>
# Lager kontoen github-regler med en egen rolle som har to rettigheter: lese og endre databasen. Google har ingen rettighet for bare regler,
# så kontoen kan også lese og skrive data. Derfor er den skilt fra github-utlegging, og bare hovedgrenen i repoet slipper til.
# Ta tilgangen bort igjen: gcloud iam service-accounts delete github-regler@<firebase-prosjekt>.iam.gserviceaccount.com
set -e; P=$1; ID=$2; [[ $P && $ID =~ ^[0-9]+$ ]] || { echo "Bruk: bash regler-tilgang.sh <firebase-prosjekt> <repo-id>"; exit 1; }
SA=github-regler@$P.iam.gserviceaccount.com; ROLLE=forgeDatabaseregler; RETT=firebasedatabase.instances.get,firebasedatabase.instances.update; export CLOUDSDK_CORE_PROJECT=$P CLOUDSDK_CORE_DISABLE_PROMPTS=1
gcloud iam workload-identity-pools providers describe repo-$ID --location=global --workload-identity-pool=github --format='value(attributeCondition)' | grep -q "refs/heads/main" || { echo "Kjør utlegging.sh først"; exit 1; }
gcloud iam service-accounts describe $SA >/dev/null 2>&1 || gcloud iam service-accounts create github-regler --display-name="Legger ut databasereglene fra GitHub"
gcloud iam roles describe $ROLLE --project=$P >/dev/null 2>&1 || gcloud iam roles create $ROLLE --project=$P --title="Databaseregler fra GitHub" --permissions=$RETT --stage=GA
for i in 1 2 3 4 5 6; do gcloud projects add-iam-policy-binding $P --member=serviceAccount:$SA --role=projects/$P/roles/$ROLLE --condition=None --format=none && break; [ $i = 6 ] && exit 1; sleep 5; done
N=$(gcloud projects describe $P --format='value(projectNumber)')
gcloud iam service-accounts add-iam-policy-binding $SA --role=roles/iam.workloadIdentityUser --member="principalSet://iam.googleapis.com/projects/$N/locations/global/workloadIdentityPools/github/attribute.repository_id/$ID" --format=none
echo "Ferdig. $SA har bare rollen $ROLLE: $RETT"
