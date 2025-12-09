#include <bits/stdc++.h>

#define ALL(vec) vec.begin(), vec.end()
#define REV(vec) vec.rbegin(), vec.rend()
#define SORT(vec) sort(ALL(vec))

using namespace std;

using ll = long long;
template <typename type>
using max_heap = priority_queue<type>;
template <typename type>
using min_heap = priority_queue<type, vector<type>, greater<type>>;

void print(const vector<ll> &arr) {
    for (const auto &a : arr)
        cout << a << " ";
    cout << endl;
}

template <typename type>
vector<type> readList(ll n) {
    vector<type> arr(n);

    for (ll i = 0; i < n; ++i)
        cin >> arr[i];

    return arr;
}

void configFiles(string fileName) {
    string inFile = fileName + ".in";
    string outFile = fileName + ".out";

    freopen(inFile.data(), "r", stdin);
    freopen(outFile.data(), "w", stdout);
}

void solve() {
    ll n, m;
    cin >> n >> m;

    if (n == 1 && m == 1) {
        cout << 0 << endl;
        return;
    }

    if (m == 1) {
        cout << n - 1 << endl;
        return;
    }

    cout << n * (m - 1) << endl;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie();
    cout.tie();
    cout << setprecision(15);
    // configFiles("");

    ll t = 1;
    while (t--)
        solve();
}
