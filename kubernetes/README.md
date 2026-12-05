# Local Kubernetes walkthrough

Build each existing Spring Boot service image from the project root:

```powershell
$services = @('service-registry','user-service','pet-service','adoption-service','shelter-service','notification-service','api-gateway')
foreach ($service in $services) { docker build -t "pet-adoption/$service`:local" "./$service" }
```

Create the namespace secret out of band. Use a strong local password and admin password; the same DB password is used for MySQL and the service connections:

```powershell
kubectl create secret generic pet-adoption-secrets --from-literal=DB_PASSWORD='your-local-db-password' --from-literal=ADMIN_PASSWORD='your-local-admin-password' --from-literal=ADMIN_EMAIL='admin@petcare.local'
kubectl apply -f kubernetes/pet-adoption.yaml
```

The manifest runs one MySQL pod with a persistent volume claim, the existing service registry and six application services. Services use ClusterIP inside the cluster; the API Gateway uses NodePort. Use `kubectl get services` and `kubectl get pods` to inspect deployment state. Cloud clusters may need a storage class and an ingress/controller configured for their environment.
