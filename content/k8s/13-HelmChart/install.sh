# Remove old chart if its already exists
helm uninstall Matrix-helm-demo
sleep 10

# Pack the Helm in the desired folder
helm package Matrix-helm-demo

# install the helm and view the output
helm install Matrix-helm-demo Matrix-helm-demo-0.1.0.tgz 

sleep 10
# verify that the chart installed
kubectl get all -n Matrix

# Check the response from the chart
kubectl delete pod busybox --force --grace-period=0 2&>/dev/null
kubectl run busybox             \
            --image=busybox     \
            --rm                \
            -it                 \
            --restart=Never     \
            -- /bin/sh -c "wget -qO- http://Matrix-helm-demo.Matrix.svc.cluster.local"
