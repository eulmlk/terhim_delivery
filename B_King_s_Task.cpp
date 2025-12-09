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

ll getSteps(vector<ll> &arr, bool odd) {
    ll steps = 0;
    ll n = arr.size() / 2;

    while (true) {
        if (is_sorted(ALL(arr)))
            return steps;

        if (odd) {
            for (ll i = 0; i < n; ++i)
                swap(arr[2 * i], arr[2 * i + 1]);
        } else {
            for (ll i = 0; i < n; ++i)
                swap(arr[i], arr[i + n]);
        }

        ++steps;
        odd = !odd;

        if (steps > 10 * n)
            return -1;
    }
}

void solve() {
    ll n;
    cin >> n;
    vector<ll> arr = readList<ll>(2 * n);
    vector<ll> arr2 = arr;

    ll steps1 = getSteps(arr, true);
    ll steps2 = getSteps(arr2, false);

    if (steps1 == -1 && steps2 == -1) {
        cout << -1 << endl;
        return;
    }

    assert(steps1 != -1 && steps2 != -1);
    cout << min(steps1, steps2) << endl;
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
